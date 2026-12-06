"""ESA question tags (unit + topic) → content/<subj>/esa_tags.txt, read by pipeline/esa.py.

    python3 tools/esatag.py <subj>          guess tags for questions that have none yet (appends; existing lines are kept)
    python3 tools/esatag.py <subj> --show   list every question by tag (to review the guesses)

esa_tags.txt: '= <unit> | <topic>' lines declare the topics in filter order; then one line per question:
'<qkey> <unit> | <topic>  # start of the question'. Edit the tag lines by hand freely: keys are the same hashes as esa_ans.txt.
The guesses come from the keyword rules below (first match wins, question text first, then the solution's text)."""
import os, re, sys, html
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'pipeline'))
import esa

ROOT = os.path.join(os.path.dirname(__file__), '..', 'content')

# subject → [(unit, topic, regex)], topics listed in filter order; '' regex = never guessed (tag by hand)
RULES = {
'os': [
 (1, 'Intro & organisation', r'\bbatch\b|multiprogramm|time.?shar|real.?time (os|operating)|what is an? (os|operating)|goals of|bootstrap|\bboot'),
 (1, 'Architecture & OS operations', r'dual.?mode|kernel mode|user mode|mode bit|interrupt|\bdma\b|multiprocessor|symmetric|asymmetric|clustered|storage hierarchy|cache|timer'),
 (1, 'Services & system calls', r'system call|os services|services provided|api|parameter passing'),
 (1, 'fork() programs', r'fork\s*\(|printf'),
 (1, 'Process system calls', r'exec|wait\s*\(|zombie|orphan|process (creation|termination)|exit\s*\('),
 (1, 'Processes', r'\bpcb\b|process control block|process state|context switch|schedulers?\b.*(long|short|medium)|(long|short|medium).term'),
 (1, 'Linux shell, bash, cron', r'\bcron|crontab|\bbash\b|shell script|\bshell\b'),
 (1, 'Scheduling + Gantt charts', r'gantt|burst|turnaround|waiting time|round.?robin|\bsjf\b|\bsrtf\b|fcfs|priority scheduling|quantum'),
 (1, 'Scheduling concepts', r'schedul|dispatcher|preemptive|starvation|aging|throughput'),
 (2, 'Signals', r'signal|sigint|sigkill|kill\s*\('),
 (2, 'IPC system calls', r'pipe|fifo|mkfifo|domain socket|shmget|shmat|msgget|msgsnd'),
 (2, 'IPC models', r'\bipc\b|inter.?process|shared memory|message passing|producer|mailbox'),
 (2, 'Deadlocks & Banker\'s', r'deadlock|banker|safe (state|sequence)|resource.allocation graph|\bneed\b'),
 (2, 'Classic problems', r'dining|philosoph|readers?.writers?|bounded.buffer|sleeping barber'),
 (2, 'Hardware synchronisation', r'test.?and.?set|compare.?and.?swap|atomic|memory barrier'),
 (2, 'Mutex & semaphores', r'semaphore|mutex|wait\s*\(\s*\)\s*and\s*signal|spinlock|monitor'),
 (2, 'Critical section & Peterson', r'critical section|peterson|race condition|mutual exclusion|bounded waiting|progress'),
 (2, 'Multicore kernel', r'multicore kernel|load balanc|processor affinity|smp'),
 (2, 'Threads & models', r'thread|pthread|many.to.one|one.to.one|many.to.many|amdahl|concurren|parallelism'),
 (3, 'Memory-mapped files', r'mmap|memory.mapped'),
 (3, 'NUMA and memory locality', r'numa|locality'),
 (3, 'Page replacement, frames and thrashing', r'replacement|\blru\b|fifo|optimal|belady|thrash|working set|frame allocation|page.fault frequency|reference string'),
 (3, 'Virtual memory and demand paging', r'virtual memory|demand paging|page fault|copy.on.write|effective access time'),
 (3, 'Page-table structure and the TLB', r'\btlb\b|hierarchical|inverted|hashed page|two.level|multi.?level|page table'),
 (3, 'Segmentation', r'segment'),
 (3, 'Paging', r'paging|page size|logical address|physical address|offset|page number|frame'),
 (3, 'Swapping, allocation and fragmentation', r'swap|fragmentation|first.fit|best.fit|worst.fit|compaction|contiguous'),
 (3, 'Main memory: hardware and binding', r'binding|base.*limit|relocation|\bmmu\b|dynamic (loading|linking)'),
 (4, 'awk and sed', r'\bawk\b|\bsed\b'),
 (4, 'RAID', r'\braid'),
 (4, 'Disk scheduling', r'sstf|scan|look|cylinder|head movement|disk scheduling|seek'),
 (4, 'Mass-storage structure', r'\bhdd\b|\bssd\b|nvm|disk (structure|formatting)|rotational|transfer rate|mass.storage|platter|sector'),
 (4, 'Access matrix', r'access matrix|domain'),
 (4, 'Access control and revocation', r'revocation|access control|capabilit|\brbac\b|role.based'),
 (4, 'System and network threats', r'worm|denial|\bdos\b|port scan|network threat|sniff|spoof'),
 (4, 'Security: program threats', r'virus|trojan|trap ?door|logic bomb|buffer overflow|malware|program threat|security'),
 (4, 'Allocation methods', r'contiguous allocation|linked allocation|indexed|\bfat\b|inode|allocation method'),
 (4, 'Free space, efficiency and performance', r'free.space|bit ?map|bit vector|free list|buffer cache|unified'),
 (4, 'File-system implementation', r'file.system implementation|\bvfs\b|layered file|directory implementation|\bfcb\b'),
 (4, 'Mounting, sharing and protection', r'mount|sharing|protection|permission|chmod'),
 (4, 'Files and directories', r'file|directory|directories|access method'),
],
'dsa': [
 (0, 'B-trees (older syllabus)', r'b.tree'),
 (4, 'Tries and suffix trees', r'\btrie|suffix|patricia'),
 (4, 'Hashing', r'hash|chaining|probing'),
 (4, 'Graph traversals and applications', r'\bdfs\b|\bbfs\b|depth.first|breadth.first|connected|topolog|path between'),
 (4, 'Graphs and their representations', r'graph|adjacency'),
 (3, 'Splay trees', r'\bsplay'),
 (3, 'AVL trees', r'\bavl'),
 (3, 'Heaps and heapsort', r'heap'),
 (3, 'Threaded binary trees', r'thread'),
 (3, 'Expression trees', r'expression tree'),
 (3, 'Binary search trees', r'\bbst\b|binary search tree'),
 (3, 'Array representation of trees', r'array (representation|implementation) of (a )?(binary )?tree|tree implemented as an array'),
 (3, 'Binary trees and traversals', r'tree|inorder|preorder|postorder|traversal|forest'),
 (2, 'Priority queues', r'priority'),
 (2, 'Queues and deques', r'queue|deque|enqueue'),
 (2, 'Circular linked lists', r'circular|josephus'),
 (2, 'Doubly linked lists', r'doubly'),
 (1, 'Multilists and skiplists', r'skip ?list|multi.?list|sparse matri|multi.linked'),
 (1, 'Expression conversion and evaluation', r'postfix|prefix|infix'),
 (1, 'Stacks and their applications', r'stack|bracket|parenthes'),
 (1, 'Singly linked lists', r'linked list|singly|\bnode\b|\blist\b'),
 (1, 'Recursion', r'recursi|towers? of hanoi|factorial|fibonacci'),
 (1, 'C revision: pointers, arrays, structures, memory', r'pointer|malloc|calloc|realloc|struct|array|union|dangling|memory'),
],
'cn': [
 (1, 'Delay, loss, throughput', r'delay|throughput|bottleneck|propagation|transmission|queu|loss'),
 (1, 'Network core & switching', r'circuit switch|packet switch|store.and.forward|\btdm\b|\bfdm\b|network of networks|\bisp\b|\bixp\b'),
 (1, 'Network edge & media', r'access network|\bdsl\b|cable|fib(er|re)|coaxial|twisted|physical media|hfc'),
 (1, 'Layers & encapsulation', r'\bosi\b|tcp/ip|layer(ed|s)|encapsulat|protocol stack'),
 (1, 'Network devices', r'\bhub\b|repeater|bridge|gateway|network devices'),
 (1, 'HTTP/2, HTTP/3, HTTPS', r'https|\bssl\b|\btls\b|http/2|http/3'),
 (1, 'Cookies & web caches', r'cookie|cache|proxy|conditional get'),
 (1, 'HTTP', r'\bhttp|persistent|\burl\b|web page|browser'),
 (1, 'Application principles', r'client.server|p2p|socket|process communication|transport services'),
 (1, 'Internet & protocols', r'protocol|internet'),
 (2, 'P2P & BitTorrent', r'bittorrent|torrent|peer|p2p|distribution time'),
 (2, 'DNS records & messages', r'resource record|\btype\b.*\b(a|ns|cname|mx)\b|dns message'),
 (2, 'DNS hierarchy & queries', r'\bdns\b|root|tld|authoritative|iterative|recursive'),
 (2, 'Socket programming', r'socket'),
 (2, 'Other protocols & ports', r'\bftp\b|smtp|\bpop|imap|snmp|telnet|\bssh\b|port number'),
 (2, 'UDP & checksum', r'\budp\b|checksum'),
 (2, 'Go-Back-N & Selective Repeat', r'go.back|selective repeat|\bgbn\b|window|pipelin'),
 (2, 'rdt 1.0 → 3.0', r'\brdt|reliable data|alternating bit|stop.and.wait'),
 (2, 'Flow control & handshake', r'flow control|handshake|\bsyn\b|\bfin\b|rwnd|receive window'),
 (2, 'TCP segments & RTT', r'\brtt\b|estimatedrtt|timeout|sequence number|segment|\bmss\b'),
 (2, 'Transport & demux', r'multiplex|demultiplex|transport layer'),
 (3, 'QUIC', r'quic'),
 (3, 'TCP congestion control', r'cwnd|slow start|congestion avoidance|ssthresh|reno|tahoe|cubic|aimd|fast recovery|bbr|dctcp|ecn'),
 (3, 'Principles of congestion control', r'congestion'),
 (3, 'NAT', r'\bnat\b'),
 (3, 'IPv4 datagram and fragmentation', r'fragment|\bmtu\b|datagram|ttl'),
 (3, 'IPv4 addressing, subnets and CIDR', r'subnet|cidr|prefix|/\d\d|address block|ip address|\bmask'),
 (3, 'Generalised forwarding, SDN, OpenFlow and P4', r'\bsdn\b|openflow|\bp4\b|generali[sz]ed forwarding|match.plus.action'),
 (3, 'Data-centre networking', r'data.?cent'),
 (3, 'Network layer and router architecture', r'router|forwarding|switching fabric|input port|output port|hol|scheduling'),
 (4, 'DHCP and ICMP', r'dhcp|icmp|traceroute|ping'),
 (4, 'IPv6', r'ipv6|tunnel'),
 (4, 'Routing algorithms', r'dijkstra|distance.vector|link.state|bellman|routing|ospf|\bbgp|\brip\b|poison'),
 (4, 'Link layer and error detection', r'crc|parity|error detection|hamming|link layer'),
 (4, 'Multiple access protocols', r'aloha|csma|collision|multiple access|token|polling'),
 (4, 'MAC addresses and ARP', r'\barp\b|mac address'),
 (4, 'VLANs', r'vlan'),
 (4, 'Ethernet and switches', r'ethernet|switch'),
 (4, 'Physical layer', r'physical layer|encoding|manchester|nrz'),
 (4, 'Wireless LANs', r'802\.11|wireless|wi.?fi|hidden|rts|cts'),
],
'dlcd': [
 (4, 'Pipelined processor', r'pipelin|hazard|forwarding|stall|flush'),
 (4, 'Multicycle processor', r'multi.?cycle'),
 (4, 'Single-cycle processor', r'single.?cycle|datapath|control unit|main decoder|alu decoder'),
 (4, 'Microarchitecture basics', r'microarchitecture|\bcpi\b'),
 (3, 'Counters and shift registers', r'counter|shift register'),
 (3, 'Memory arrays and logic arrays', r'\bram\b|\brom\b|sram|dram|memory array|\bpla\b|fpga|logic array|word ?line|bit ?line'),
 (3, 'Addressing modes', r'addressing mode'),
 (3, 'Machine language', r'machine (language|code)|r.type|i.type|j.type|encod|hex|0x'),
 (3, 'Compiling, assembling and loading', r'linker|loader|assembler|memory map|compil'),
 (3, 'Parallelism', r'parallel|latency|throughput'),
 (3, 'Programming', r'loop|array|procedure|function|stack|\bjal\b|\bbeq\b|\bbne\b|while|for\b'),
 (3, 'Assembly language and operands', r'mips|assembly|register|instruction|\blw\b|\bsw\b|endian'),
 (2, 'Finite state machines', r'\bfsm\b|state machine|moore|mealy|state (diagram|transition|table)|sequence detector'),
 (2, 'Timing of sequential logic', r'setup|hold time|clock skew|metastab|tpcq|tccq|max(imum)? (clock )?frequency'),
 (2, 'Number systems', r'fixed.point|floating|ieee|754|bcd|two.?s complement|sign.magnitude|number system|binary|octal'),
 (2, 'ALU, shifters, multiplier, divider', r'\balu\b|shift|multipl|divid|comparator'),
 (2, 'Adders and subtractors', r'adder|subtract|carry|ripple|lookahead|prefix'),
 (1, 'Latches and flip-flops', r'latch|flip.?flop|\bjk\b|\bsr\b'),
 (1, 'Synchronous sequential logic', r'synchronous|sequential|clock'),
 (1, 'Combinational building blocks', r'mux|multiplexer|decoder|encoder|demultiplexer'),
 (1, 'Timing', r'propagation delay|contamination|glitch|hazard|critical path'),
 (1, 'Karnaugh maps', r'k.?map|karnaugh|don.t care|minimi[sz]|prime implicant|quine'),
 (1, 'Boolean algebra', r'de ?morgan|theorem|duality|consensus|simplify'),
 (1, 'Boolean equations', r'sop|pos|sum.of.products|product.of.sums|minterm|maxterm|truth table|boolean'),
],
'mfds': [
 (4, 'Linear regression', r'regression|least.squares line|correlation|slope|intercept'),
 (4, 'ANOVA', r'anova|f.statistic|between.group'),
 (4, 'Chi-square tests', r'chi|goodness of fit|contingency|independence of attributes'),
 (4, 'Type I & II errors and power', r'type i|type ii|power'),
 (4, 'Tests for proportions', r'proportion.*(test|hypothes)|(test|hypothes).*proportion'),
 (4, 'Two-sample tests', r'two.sample|difference (of|between) (the )?means|paired'),
 (4, 'Small-sample t tests', r't.test|student|\bt\b.*\bdf\b|signed.rank'),
 (4, 'Tests for a mean and P-values', r'hypothes|p.value|null|significance|reject'),
 (3, 'Confidence intervals', r'confidence interval|margin of error|sample size'),
 (3, 'Maximum likelihood & MAP', r'likelihood|\bmle\b|\bmap\b|posterior|prior'),
 (3, 'Point estimation, bias & MSE', r'estimat|bias|\bmse\b|mean squared'),
 (3, 'Central limit theorem', r'central limit|\bclt\b'),
 (3, 'Multivariate normal', r'multivariate|bivariate|covariance matrix'),
 (3, 'Probability distributions', r'binomial|normal|poisson|probability|random variable|expected|variance|pdf|pmf'),
 (3, 'Sampling & data types', r'sampl|population|stratified|cluster|systematic|nominal|ordinal'),
 (2, 'SVD & PCA', r'singular|\bsvd\b|\bpca\b|principal component'),
 (2, 'Symmetric matrices & definiteness', r'definite|quadratic form|symmetric|cholesky|\bll\^t|ll\^\{?t'),
 (2, 'Eigenvalues & diagonalization', r'eigen|diagonali|cayley|characteristic|\\lambda'),
 (2, 'Gram–Schmidt & QR', r'gram|orthonormal basis|\bqr\b|q_1'),
 (2, 'Least squares', r'least squares|best fit|normal equation|a\^ta\s*\\hat'),
 (2, 'Projections & orthogonality', r'project|orthogonal|perp|dot product|inner product|norm|angle'),
 (1, 'Linear transformations', r'linear transformation|t\(|kernel|range|one.to.one|onto|\[t\]'),
 (1, 'Four fundamental subspaces', r'null ?space|column space|row space|left null|n\(a|c\(a|fundamental subspace'),
 (1, 'Independence, span, basis & dimension', r'independen|span|basis|dimension|\bdim\b'),
 (1, 'Vector spaces & subspaces', r'vector space|subspace'),
 (1, 'LU decomposition', r'\blu\b|a = lu|ldu|\bl = |elimination matri|permutation'),
 (1, 'Inverses by Gauss–Jordan', r'invers|gauss.jordan|a\^\{-1\}'),
 (1, 'Rank & echelon forms', r'rank|echelon|rref'),
 (1, 'Gaussian elimination & consistency', r'consisten|elimination|solution|system|pivot|row picture|column picture|plane'),
],
}

def tagfile(s): return os.path.join(ROOT, s, 'esa_tags.txt')

def questions(s):
    """unique questions in paper order: [(qkey, question text, solution text, Q)]"""
    ans = esa.load_answers(os.path.join(ROOT, s, 'esa_ans.txt'))
    seen, out = set(), []
    for P in esa.parse(os.path.join(ROOT, s, 'esa.txt')):
        for Q in P['qs']:
            k = esa.qkey(Q)
            if k in seen: continue
            seen.add(k)
            q = ' '.join([Q['first']] + [v for t, v in Q['body'] if t != 'img'])
            a = html.unescape(re.sub(r'<[^>]+>', ' ', ans.get(k, '')))
            out.append((k, re.sub(r'\s+', ' ', q), re.sub(r'\s+', ' ', a), Q))
    return out

def guess(s, q, a):
    for txt in (q, a):
        for u, t, rx in RULES[s]:
            if rx and re.search(rx, txt.lower()): return u, t
    return None

def snippet(q, Q):
    if Q['first'] in ('(see figure)', ''): return '[figure] ' + ' '.join(v for t, v in Q['body'] if t == 'img')
    return q[:90]

def main():
    s = sys.argv[1]; show = '--show' in sys.argv
    tags = esa.load_tags(tagfile(s)) if os.path.exists(tagfile(s)) else ({}, [])
    have, order = tags
    qs = questions(s)
    if show:
        by = {}
        for k, q, a, Q in qs: by.setdefault(have.get(k, (0, '?')), []).append('  %s %s' % (k, snippet(q, Q)))
        for key in sorted(by, key=lambda x: (order.index(x) if x in order else 999)):
            print('== %s | %s (%d)' % (key[0], key[1], len(by[key]))); print('\n'.join(by[key]))
        return
    new = []
    for k, q, a, Q in qs:
        if k in have: continue
        g = guess(s, q, a) or (0, '?')
        new.append('%s %s | %s  # %s' % (k, g[0], g[1], snippet(q, Q).replace('#', '')))
    if not os.path.exists(tagfile(s)):
        head = ['# ESA question tags: unit + topic (tools/esatag.py guesses, edit by hand). "= unit | topic" lines set the filter order.']
        head += ['= %d | %s' % (u, t) for u, t, rx in sorted(RULES[s], key=lambda r: r[0])]
        open(tagfile(s), 'w', encoding='utf8').write('\n'.join(head) + '\n\n')
    with open(tagfile(s), 'a', encoding='utf8') as f: f.write(''.join(x + '\n' for x in new))
    print('%s: %d new tags (%d unguessed), %d kept' % (s, len(new), sum(1 for x in new if ' 0 | ?' in x), len(have)))

if __name__ == '__main__': main()
