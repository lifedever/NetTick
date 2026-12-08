import Darwin
import Foundation

/// 物理网卡的累计收发字节（菜单栏的实时速率、开机以来的总量都用它）。计数从开机起累计，休眠唤醒不清零。
///
/// 只算 en* 且类型是以太网（Wi-Fi、有线、USB 网卡都是）：utun 是代理 / VPN 的虚拟网卡，
/// 开着 TUN 模式时 App 的流量会先进 utun 再从 en0 出去，两个都算就是双倍；lo0 是本机回环。
///
/// 用 IFMIB（net.link.generic.ifdata.<序号>.general）逐个网卡读 if_data64。
/// 别用 NET_RT_IFLIST2：if_msghdr2 里虽然也是 if_data64，实测（2026-11-25，macOS 27）给 App 的值被截成 32 位，
/// 每 4 GB 回绕（en0 实际 38.4 GB，读到 4.06 GB，正好是除以 2³² 的余数）；IFMIB 和 netstat -ib 一致。
/// getifaddrs 给的 if_data 本来就是 32 位。
enum InterfaceCounters {

    struct Totals {
        var rx: UInt64
        var tx: UInt64
    }

    static func read() -> Totals? {
        guard let list = if_nameindex() else { return nil }
        defer { if_freenameindex(list) }
        var totals = Totals(rx: 0, tx: 0)
        var any = false
        var p = list
        while p.pointee.if_index != 0 {
            if let cname = p.pointee.if_name, String(cString: cname).hasPrefix("en"),
               let d = ifData(index: Int32(p.pointee.if_index)), Int32(d.ifi_type) == IFT_ETHER {
                totals.rx &+= d.ifi_ibytes
                totals.tx &+= d.ifi_obytes
                any = true
            }
            p = p.advanced(by: 1)
        }
        return any ? totals : nil
    }

    private static func ifData(index: Int32) -> if_data64? {
        var mib: [Int32] = [CTL_NET, PF_LINK, NETLINK_GENERIC, IFMIB_IFDATA, index, IFDATA_GENERAL]
        var data = ifmibdata()
        var len = MemoryLayout<ifmibdata>.size
        guard sysctl(&mib, 6, &data, &len, nil, 0) == 0 else { return nil }
        return data.ifmd_data
    }
}

/// 网卡序号 → 名字（en0、utun8…），带缓存
func interfaceName(_ index: Int) -> String {
    InterfaceNameCache.shared.name(index)
}

/// 每条新连接都要查一次，所以查不到的不能每次都现查：if_indextoname 每调一次都用 getifaddrs 把全部网卡
/// （本机 30 多块）读一遍，而还没选定网卡的连接序号是 0，永远查不到。2026-12-08 iPhone 镜像连不上手机、
/// 每秒新建上万条连接，每条现查一次，采集队列跟不上，回调积压到 2.9 GB、CPU 100% 以上持续十来分钟。
/// 现在序号 0 直接返回空；别的查不到时整张表最多每秒重读一次（虚拟网卡稍后才建出来也认得到）。
private final class InterfaceNameCache {
    static let shared = InterfaceNameCache()
    private var cache: [Int: String] = [:]
    private var lastReload = Date.distantPast
    private let lock = NSLock()

    func name(_ index: Int) -> String {
        guard index > 0 else { return "" }
        lock.lock(); defer { lock.unlock() }
        if let n = cache[index] { return n }
        let now = Date()
        guard now.timeIntervalSince(lastReload) >= 1 else { return "" }
        lastReload = now
        guard let list = if_nameindex() else { return "" }
        defer { if_freenameindex(list) }
        var p = list
        while p.pointee.if_index != 0 {
            if let c = p.pointee.if_name { cache[Int(p.pointee.if_index)] = String(cString: c) }
            p = p.advanced(by: 1)
        }
        return cache[index] ?? ""
    }
}
