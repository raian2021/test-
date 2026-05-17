import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";

// ─── DEVICE DATABASE ────────────────────────────────────────────────────────
const DEVICE_DB = {
  router: [
    { id: "udm-pro", name: "UniFi Dream Machine Pro", brand: "Ubiquiti", ports: 9, throughput: "10 Gbps", price: 379, power: 33, color: "#0066FF" },
    { id: "ccr2004", name: "CCR2004-1G-12S+2XS", brand: "MikroTik", ports: 15, throughput: "25 Gbps", price: 699, power: 28, color: "#CC0000" },
    { id: "pfsense-4100", name: "pfSense 4100", brand: "pfSense", ports: 6, throughput: "5 Gbps", price: 599, power: 25, color: "#CC6600" },
  ],
  switch: [
    { id: "usw-pro-48", name: "UniFi Switch Pro 48", brand: "Ubiquiti", ports: 48, throughput: "176 Gbps", price: 499, power: 195, color: "#0066FF" },
    { id: "catalyst-9200", name: "Catalyst 9200L-24P", brand: "Cisco", ports: 24, throughput: "128 Gbps", price: 1299, power: 370, color: "#049FD9" },
    { id: "aruba-1930", name: "Aruba 1930 24G", brand: "Aruba", ports: 24, throughput: "56 Gbps", price: 349, power: 30, color: "#FF8300" },
    { id: "tplink-sg3428", name: "Omada SG3428X", brand: "TP-Link", ports: 28, throughput: "128 Gbps", price: 249, power: 22, color: "#00A0E9" },
  ],
  ap: [
    { id: "u6-pro", name: "UniFi U6 Pro", brand: "Ubiquiti", ports: 1, throughput: "5.3 Gbps", price: 179, power: 13, wifi: "WiFi 6", color: "#0066FF" },
    { id: "u6-mesh", name: "UniFi U6 Mesh", brand: "Ubiquiti", ports: 1, throughput: "5.3 Gbps", price: 199, power: 13, wifi: "WiFi 6", color: "#0066FF" },
    { id: "aruba-ap505", name: "Aruba AP-505", brand: "Aruba", ports: 2, throughput: "2.4 Gbps", price: 299, power: 15, wifi: "WiFi 6", color: "#FF8300" },
    { id: "omada-eap670", name: "Omada EAP670", brand: "TP-Link", ports: 1, throughput: "5.4 Gbps", price: 89, power: 22, wifi: "WiFi 6", color: "#00A0E9" },
  ],
  nas: [
    { id: "ds1621+", name: "DiskStation DS1621+", brand: "Synology", ports: 4, throughput: "2.5 Gbps", price: 699, power: 35, color: "#B5B5B6" },
    { id: "ts-464", name: "TS-464 NAS", brand: "QNAP", ports: 2, throughput: "2.5 Gbps", price: 549, power: 38, color: "#0099CC" },
  ],
  server: [
    { id: "pe-r750", name: "PowerEdge R750", brand: "Dell", ports: 4, throughput: "25 Gbps", price: 4299, power: 750, color: "#007DB8" },
    { id: "proxmox-mini", name: "Proxmox Mini PC", brand: "Generic", ports: 2, throughput: "2.5 Gbps", price: 349, power: 45, color: "#E57000" },
  ],
  camera: [
    { id: "g4-pro", name: "UniFi G4 Pro", brand: "Ubiquiti", ports: 1, throughput: "N/A", price: 299, power: 13, color: "#0066FF" },
    { id: "g5-turret", name: "UniFi G5 Turret", brand: "Ubiquiti", ports: 1, throughput: "N/A", price: 149, power: 9, color: "#0066FF" },
  ],
  firewall: [
    { id: "sg-4860", name: "SG-4860 1U", brand: "pfSense", ports: 6, throughput: "4 Gbps", price: 799, power: 60, color: "#CC6600" },
    { id: "asa-5506", name: "ASA 5506-X", brand: "Cisco", ports: 8, throughput: "750 Mbps", price: 999, power: 35, color: "#049FD9" },
  ],
  isp: [
    { id: "generic-modem", name: "ISP Modem/ONT", brand: "ISP", ports: 1, throughput: "1 Gbps", price: 0, power: 12, color: "#888888" },
  ],
  iot: [
    { id: "smart-hub", name: "Home Assistant Hub", brand: "Generic", ports: 1, throughput: "100 Mbps", price: 99, power: 8, color: "#41BDF5" },
  ],
  ups: [
    { id: "smart-1500", name: "Smart-UPS 1500VA", brand: "APC", ports: 0, throughput: "N/A", price: 549, power: -1500, color: "#FFCC00" },
  ],
};

const DEVICE_ICONS = {
  router: (c) => `<svg viewBox="0 0 40 40" fill="none"><rect x="4" y="14" width="32" height="12" rx="3" fill="${c}" opacity="0.9"/><circle cx="30" cy="20" r="2" fill="white"/><circle cx="24" cy="20" r="2" fill="white"/><rect x="10" y="17" width="8" height="6" rx="1" fill="white" opacity="0.4"/><line x1="14" y1="8" x2="10" y2="14" stroke="${c}" strokeWidth="1.5"/><line x1="20" y1="6" x2="20" y2="14" stroke="${c}" strokeWidth="1.5"/><line x1="26" y1="8" x2="30" y2="14" stroke="${c}" strokeWidth="1.5"/></svg>`,
  switch: (c) => `<svg viewBox="0 0 40 40" fill="none"><rect x="4" y="15" width="32" height="10" rx="2" fill="${c}" opacity="0.9"/><rect x="8" y="18" width="3" height="4" rx="0.5" fill="white" opacity="0.7"/><rect x="13" y="18" width="3" height="4" rx="0.5" fill="white" opacity="0.7"/><rect x="18" y="18" width="3" height="4" rx="0.5" fill="white" opacity="0.7"/><rect x="23" y="18" width="3" height="4" rx="0.5" fill="white" opacity="0.7"/><rect x="28" y="18" width="3" height="4" rx="0.5" fill="white" opacity="0.4"/><circle cx="34" cy="20" r="1.5" fill="#00FF88"/></svg>`,
  ap: (c) => `<svg viewBox="0 0 40 40" fill="none"><circle cx="20" cy="24" r="6" fill="${c}" opacity="0.9"/><path d="M12 17 Q20 10 28 17" stroke="${c}" strokeWidth="2" fill="none" opacity="0.6"/><path d="M8 13 Q20 4 32 13" stroke="${c}" strokeWidth="1.5" fill="none" opacity="0.35"/><circle cx="20" cy="24" r="2" fill="white"/></svg>`,
  nas: (c) => `<svg viewBox="0 0 40 40" fill="none"><rect x="8" y="8" width="24" height="24" rx="3" fill="${c}" opacity="0.9"/><rect x="12" y="13" width="16" height="4" rx="1" fill="white" opacity="0.5"/><rect x="12" y="19" width="16" height="4" rx="1" fill="white" opacity="0.5"/><circle cx="25" cy="15" r="1" fill="#00FF88"/><circle cx="25" cy="21" r="1" fill="#00FF88"/></svg>`,
  server: (c) => `<svg viewBox="0 0 40 40" fill="none"><rect x="6" y="7" width="28" height="26" rx="2" fill="${c}" opacity="0.9"/><rect x="10" y="11" width="20" height="5" rx="1" fill="white" opacity="0.3"/><rect x="10" y="18" width="20" height="5" rx="1" fill="white" opacity="0.3"/><rect x="10" y="25" width="20" height="5" rx="1" fill="white" opacity="0.3"/><circle cx="28" cy="13.5" r="1" fill="#00FF88"/></svg>`,
  camera: (c) => `<svg viewBox="0 0 40 40" fill="none"><rect x="8" y="14" width="18" height="12" rx="3" fill="${c}" opacity="0.9"/><polygon points="26,14 34,10 34,30 26,26" fill="${c}" opacity="0.7"/><circle cx="17" cy="20" r="4" fill="white" opacity="0.3"/><circle cx="17" cy="20" r="2" fill="white" opacity="0.6"/></svg>`,
  firewall: (c) => `<svg viewBox="0 0 40 40" fill="none"><path d="M20 4 L32 10 L32 22 Q32 32 20 36 Q8 32 8 22 L8 10 Z" fill="${c}" opacity="0.85"/><path d="M16 20 L19 23 L24 17" stroke="white" strokeWidth="2.5" fill="none" strokeLinecap="round"/></svg>`,
  isp: (c) => `<svg viewBox="0 0 40 40" fill="none"><rect x="8" y="16" width="24" height="12" rx="2" fill="${c}" opacity="0.8"/><path d="M14 16 L14 10 M20 16 L20 8 M26 16 L26 10" stroke="${c}" strokeWidth="2" opacity="0.6"/><circle cx="14" cy="9" r="2" fill="${c}" opacity="0.8"/><circle cx="20" cy="7" r="2" fill="${c}" opacity="0.8"/><circle cx="26" cy="9" r="2" fill="${c}" opacity="0.8"/></svg>`,
  iot: (c) => `<svg viewBox="0 0 40 40" fill="none"><circle cx="20" cy="20" r="12" fill="${c}" opacity="0.85"/><circle cx="20" cy="20" r="5" fill="white" opacity="0.3"/><line x1="20" y1="8" x2="20" y2="14" stroke="white" strokeWidth="1.5"/><line x1="20" y1="26" x2="20" y2="32" stroke="white" strokeWidth="1.5"/><line x1="8" y1="20" x2="14" y2="20" stroke="white" strokeWidth="1.5"/><line x1="26" y1="20" x2="32" y2="20" stroke="white" strokeWidth="1.5"/></svg>`,
  ups: (c) => `<svg viewBox="0 0 40 40" fill="none"><rect x="8" y="10" width="24" height="20" rx="3" fill="${c}" opacity="0.85"/><path d="M22 16 L18 22 L21 22 L18 28" stroke="white" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"/></svg>`,
};

const VLANS = [
  { id: 10, name: "Management", color: "#3B82F6", subnet: "10.0.10.0/24" },
  { id: 20, name: "Trusted", color: "#10B981", subnet: "10.0.20.0/24" },
  { id: 30, name: "IoT", color: "#F59E0B", subnet: "10.0.30.0/24" },
  { id: 40, name: "Guest", color: "#8B5CF6", subnet: "10.0.40.0/24" },
  { id: 50, name: "Cameras", color: "#EF4444", subnet: "10.0.50.0/24" },
  { id: 60, name: "Servers", color: "#06B6D4", subnet: "10.0.60.0/24" },
];

const SIDEBAR_CATEGORIES = Object.keys(DEVICE_DB).map(k => ({
  key: k,
  label: k.charAt(0).toUpperCase() + k.slice(1) + "s",
  devices: DEVICE_DB[k],
}));

const AI_SUGGESTIONS = [
  { icon: "⚡", title: "Bottleneck Detected", body: "Your switch uplink is 1G but ISP delivers 2.5G. Upgrade to a 10G-capable switch.", severity: "warn" },
  { icon: "🔒", title: "Security Gap", body: "IoT devices and trusted clients are on the same VLAN. Isolate IoT traffic to prevent lateral movement.", severity: "error" },
  { icon: "📶", title: "Wi-Fi Overlap", body: "APs 2 and 3 are within 8m on the same channel. Set AP3 to auto-channel or 5GHz only.", severity: "warn" },
  { icon: "✅", title: "Redundancy OK", body: "Dual WAN failover detected. BGP failover time estimated at ~3s.", severity: "ok" },
  { icon: "💡", title: "Cost Optimisation", body: "Replacing Cisco ASA with a pfSense appliance saves £640 with equal throughput for this topology.", severity: "ok" },
  { icon: "🌡", title: "Thermal Alert", body: "Rack estimated at 68°C peak. Add 1U blanking panels and verify airflow direction.", severity: "error" },
];

const PANEL_TABS = ["Topology", "VLANs", "Rack", "Analytics", "AI Assist", "Config"];

let nodeIdCounter = 100;

const defaultNodes = [
  { id: 1, type: "isp", device: DEVICE_DB.isp[0], x: 420, y: 60, label: "ISP / ONT", vlan: null, connections: [2] },
  { id: 2, type: "router", device: DEVICE_DB.router[0], x: 420, y: 180, label: "UDM Pro", vlan: 10, connections: [1, 3, 4] },
  { id: 3, type: "switch", device: DEVICE_DB.switch[0], x: 200, y: 320, label: "USW Pro 48", vlan: 10, connections: [2, 5, 6, 7] },
  { id: 4, type: "firewall", device: DEVICE_DB.firewall[0], x: 640, y: 320, label: "pfSense FW", vlan: 10, connections: [2, 8] },
  { id: 5, type: "ap", device: DEVICE_DB.ap[0], x: 60, y: 460, label: "U6 Pro — Floor 1", vlan: 20, connections: [3] },
  { id: 6, type: "nas", device: DEVICE_DB.nas[0], x: 200, y: 460, label: "DS1621+ NAS", vlan: 60, connections: [3] },
  { id: 7, type: "camera", device: DEVICE_DB.camera[0], x: 340, y: 460, label: "G4 Pro Cam", vlan: 50, connections: [3] },
  { id: 8, type: "server", device: DEVICE_DB.server[0], x: 640, y: 460, label: "PowerEdge R750", vlan: 60, connections: [4] },
  { id: 9, type: "iot", device: DEVICE_DB.iot[0], x: 60, y: 580, label: "HA Hub", vlan: 30, connections: [5] },
];

function svgIcon(type, color, size = 32) {
  const fn = DEVICE_ICONS[type] || DEVICE_ICONS.router;
  return `data:image/svg+xml;base64,${btoa(fn(color))}`;
}

function getVlanColor(vlanId) {
  const v = VLANS.find(x => x.id === vlanId);
  return v ? v.color : "#666";
}

function generateConfig(nodes) {
  const vlansUsed = [...new Set(nodes.filter(n => n.vlan).map(n => n.vlan))];
  let config = `! NetForge Generated Config — UniFi / RouterOS\n! Generated: ${new Date().toISOString()}\n\n`;
  config += `! === VLANs ===\n`;
  vlansUsed.forEach(vid => {
    const v = VLANS.find(x => x.id === vid);
    if (v) config += `vlan ${v.id}\n  name ${v.name}\n  subnet ${v.subnet}\n!\n`;
  });
  config += `\n! === DHCP Scopes ===\n`;
  vlansUsed.forEach(vid => {
    const v = VLANS.find(x => x.id === vid);
    if (v) {
      const base = v.subnet.split(".").slice(0,3).join(".");
      config += `ip dhcp pool VLAN${v.id}_${v.name}\n  network ${v.subnet}\n  default-router ${base}.1\n  dns-server 1.1.1.1 8.8.8.8\n!\n`;
    }
  });
  config += `\n! === Firewall Rules ===\n`;
  config += `! Allow Trusted -> Internet\nacl permit ip 10.0.20.0 0.0.0.255 any\n`;
  config += `! Deny IoT -> Trusted\nacl deny ip 10.0.30.0 0.0.0.255 10.0.20.0 0.0.0.255\n`;
  config += `! Allow IoT -> Internet\nacl permit ip 10.0.30.0 0.0.0.255 any\n`;
  config += `! Isolate Guest\nacl deny ip 10.0.40.0 0.0.0.255 10.0.0.0 0.0.255.255\nacl permit ip 10.0.40.0 0.0.0.255 any\n`;
  return config;
}

// ─── MAIN APP ────────────────────────────────────────────────────────────────
export default function NetForge() {
  const [nodes, setNodes] = useState(defaultNodes);
  const [selectedNode, setSelectedNode] = useState(null);
  const [draggingNode, setDraggingNode] = useState(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [activeTab, setActiveTab] = useState("Topology");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [rightPanelOpen, setRightPanelOpen] = useState(true);
  const [addingCategory, setAddingCategory] = useState("router");
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  const [panStartCanvas, setPanStartCanvas] = useState({ x: 0, y: 0 });
  const [connectingFrom, setConnectingFrom] = useState(null);
  const [contextMenu, setContextMenu] = useState(null);
  const [packets, setPackets] = useState([]);
  const [showVlanOverlay, setShowVlanOverlay] = useState(true);
  const [ticker, setTicker] = useState(0);
  const canvasRef = useRef(null);
  const animRef = useRef(null);
  const packetIdRef = useRef(0);

  // Animate packets along edges
  useEffect(() => {
    const interval = setInterval(() => {
      setTicker(t => t + 1);
      // spawn new packets randomly
      setPackets(prev => {
        const filtered = prev.filter(p => p.progress < 1);
        if (Math.random() < 0.4 && nodes.length > 1) {
          const srcNode = nodes[Math.floor(Math.random() * nodes.length)];
          if (srcNode.connections.length > 0) {
            const targetId = srcNode.connections[Math.floor(Math.random() * srcNode.connections.length)];
            const tgtNode = nodes.find(n => n.id === targetId);
            if (tgtNode) {
              filtered.push({
                id: packetIdRef.current++,
                srcId: srcNode.id,
                dstId: targetId,
                progress: 0,
                color: getVlanColor(srcNode.vlan) || "#3B82F6",
              });
            }
          }
        }
        return filtered.map(p => ({ ...p, progress: Math.min(1, p.progress + 0.03 + Math.random() * 0.02) }));
      });
    }, 50);
    return () => clearInterval(interval);
  }, [nodes]);

  const getConnections = useCallback(() => {
    const edges = [];
    const seen = new Set();
    nodes.forEach(node => {
      node.connections.forEach(targetId => {
        const key = [Math.min(node.id, targetId), Math.max(node.id, targetId)].join("-");
        if (!seen.has(key)) {
          seen.add(key);
          const target = nodes.find(n => n.id === targetId);
          if (target) edges.push({ from: node, to: target, key });
        }
      });
    });
    return edges;
  }, [nodes]);

  const handleCanvasMouseDown = (e) => {
    if (e.target === canvasRef.current || e.target.classList.contains("canvas-bg")) {
      setIsPanning(true);
      setPanStart({ x: e.clientX, y: e.clientY });
      setPanStartCanvas({ ...pan });
      setSelectedNode(null);
      setContextMenu(null);
    }
  };

  const handleCanvasMouseMove = (e) => {
    if (isPanning) {
      setPan({
        x: panStartCanvas.x + (e.clientX - panStart.x),
        y: panStartCanvas.y + (e.clientY - panStart.y),
      });
    }
    if (draggingNode) {
      setNodes(prev => prev.map(n => n.id === draggingNode ? {
        ...n,
        x: (e.clientX - dragOffset.x - pan.x) / zoom,
        y: (e.clientY - dragOffset.y - pan.y) / zoom,
      } : n));
    }
  };

  const handleCanvasMouseUp = () => {
    setIsPanning(false);
    setDraggingNode(null);
  };

  const handleWheel = (e) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? 0.9 : 1.1;
    setZoom(z => Math.min(3, Math.max(0.3, z * delta)));
  };

  const handleNodeMouseDown = (e, nodeId) => {
    e.stopPropagation();
    setContextMenu(null);
    if (connectingFrom !== null) {
      if (connectingFrom !== nodeId) {
        setNodes(prev => prev.map(n => {
          if (n.id === connectingFrom && !n.connections.includes(nodeId)) {
            return { ...n, connections: [...n.connections, nodeId] };
          }
          if (n.id === nodeId && !n.connections.includes(connectingFrom)) {
            return { ...n, connections: [...n.connections, connectingFrom] };
          }
          return n;
        }));
      }
      setConnectingFrom(null);
      return;
    }
    const node = nodes.find(n => n.id === nodeId);
    const rect = canvasRef.current.getBoundingClientRect();
    setDraggingNode(nodeId);
    setDragOffset({
      x: e.clientX - rect.left - (node.x * zoom + pan.x),
      y: e.clientY - rect.top - (node.y * zoom + pan.y),
    });
    setSelectedNode(nodeId);
  };

  const handleNodeRightClick = (e, nodeId) => {
    e.preventDefault();
    e.stopPropagation();
    setContextMenu({ x: e.clientX, y: e.clientY, nodeId });
  };

  const handleContextAction = (action) => {
    const { nodeId } = contextMenu;
    if (action === "connect") setConnectingFrom(nodeId);
    if (action === "delete") setNodes(prev => {
      const filtered = prev.filter(n => n.id !== nodeId);
      return filtered.map(n => ({ ...n, connections: n.connections.filter(c => c !== nodeId) }));
    });
    if (action === "select") setSelectedNode(nodeId);
    setContextMenu(null);
  };

  const addDevice = (type, device) => {
    nodeIdCounter++;
    const newNode = {
      id: nodeIdCounter,
      type,
      device,
      x: 300 + Math.random() * 200,
      y: 300 + Math.random() * 100,
      label: device.name,
      vlan: null,
      connections: [],
    };
    setNodes(prev => [...prev, newNode]);
    setSelectedNode(nodeIdCounter);
  };

  const updateSelectedVlan = (vlanId) => {
    setNodes(prev => prev.map(n => n.id === selectedNode ? { ...n, vlan: vlanId } : n));
  };

  const updateSelectedLabel = (label) => {
    setNodes(prev => prev.map(n => n.id === selectedNode ? { ...n, label } : n));
  };

  const edges = getConnections();
  const selectedNodeData = nodes.find(n => n.id === selectedNode);
  const totalPower = nodes.reduce((s, n) => s + (n.device?.power > 0 ? n.device.power : 0), 0);
  const totalCost = nodes.reduce((s, n) => s + (n.device?.price || 0), 0);

  return (
    <div style={{
      width: "100vw", height: "100vh", background: "#070A14",
      fontFamily: "'DM Mono', 'JetBrains Mono', 'Fira Code', monospace",
      display: "flex", flexDirection: "column", overflow: "hidden",
      color: "#E2E8F0",
    }}>
      {/* ── TOP NAV ── */}
      <div style={{
        height: 52, background: "rgba(10,14,28,0.98)", borderBottom: "1px solid rgba(255,255,255,0.06)",
        display: "flex", alignItems: "center", padding: "0 16px", gap: 12, flexShrink: 0,
        backdropFilter: "blur(20px)", zIndex: 100,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginRight: 16 }}>
          <div style={{
            width: 28, height: 28, borderRadius: 8,
            background: "linear-gradient(135deg,#3B82F6,#8B5CF6)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 14, fontWeight: 700,
          }}>N</div>
          <span style={{ fontSize: 14, fontWeight: 700, color: "#F8FAFC", letterSpacing: "0.05em" }}>NETFORGE</span>
          <span style={{ fontSize: 10, color: "#64748B", marginTop: 2 }}>ENTERPRISE</span>
        </div>

        {/* Tab bar */}
        {PANEL_TABS.map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)} style={{
            background: activeTab === tab ? "rgba(59,130,246,0.15)" : "transparent",
            border: activeTab === tab ? "1px solid rgba(59,130,246,0.4)" : "1px solid transparent",
            color: activeTab === tab ? "#93C5FD" : "#64748B",
            padding: "4px 12px", borderRadius: 6, cursor: "pointer", fontSize: 11,
            fontFamily: "inherit", transition: "all 0.15s", letterSpacing: "0.04em",
          }}>{tab}</button>
        ))}

        <div style={{ marginLeft: "auto", display: "flex", gap: 8, alignItems: "center" }}>
          <div style={{ fontSize: 10, color: "#475569", background: "rgba(255,255,255,0.04)", padding: "3px 10px", borderRadius: 4 }}>
            {nodes.length} DEVICES
          </div>
          <div style={{ fontSize: 10, color: "#10B981", background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.2)", padding: "3px 10px", borderRadius: 4 }}>
            ● LIVE
          </div>
          <button onClick={() => setShowVlanOverlay(v => !v)} style={{
            background: showVlanOverlay ? "rgba(139,92,246,0.15)" : "rgba(255,255,255,0.04)",
            border: `1px solid ${showVlanOverlay ? "rgba(139,92,246,0.4)" : "transparent"}`,
            color: showVlanOverlay ? "#A78BFA" : "#64748B",
            padding: "4px 10px", borderRadius: 6, cursor: "pointer", fontSize: 10,
            fontFamily: "inherit",
          }}>VLAN MAP</button>
        </div>
      </div>

      <div style={{ flex: 1, display: "flex", overflow: "hidden" }}>
        {/* ── LEFT SIDEBAR ── */}
        <AnimatePresence>
          {sidebarOpen && (
            <motion.div
              initial={{ x: -260 }} animate={{ x: 0 }} exit={{ x: -260 }}
              transition={{ type: "spring", stiffness: 400, damping: 40 }}
              style={{
                width: 240, background: "rgba(10,14,28,0.97)", borderRight: "1px solid rgba(255,255,255,0.06)",
                display: "flex", flexDirection: "column", zIndex: 50, flexShrink: 0,
                backdropFilter: "blur(20px)",
              }}
            >
              <div style={{ padding: "12px 16px 8px", fontSize: 9, color: "#475569", letterSpacing: "0.1em" }}>DEVICE LIBRARY</div>
              <div style={{ overflowY: "auto", flex: 1, paddingBottom: 16 }}>
                {SIDEBAR_CATEGORIES.map(cat => (
                  <div key={cat.key}>
                    <div
                      onClick={() => setAddingCategory(addingCategory === cat.key ? null : cat.key)}
                      style={{
                        padding: "6px 16px", fontSize: 10, color: "#94A3B8",
                        cursor: "pointer", display: "flex", alignItems: "center", gap: 6,
                        userSelect: "none", letterSpacing: "0.06em",
                      }}
                    >
                      <span style={{ transform: addingCategory === cat.key ? "rotate(90deg)" : "none", display: "inline-block", transition: "transform 0.15s", fontSize: 8 }}>▶</span>
                      {cat.label.toUpperCase()}
                    </div>
                    <AnimatePresence>
                      {addingCategory === cat.key && (
                        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} style={{ overflow: "hidden" }}>
                          {cat.devices.map(device => (
                            <div
                              key={device.id}
                              draggable
                              onClick={() => addDevice(cat.key, device)}
                              style={{
                                padding: "8px 16px 8px 28px", cursor: "pointer",
                                borderLeft: `2px solid ${device.color}22`,
                                margin: "1px 0",
                                transition: "background 0.1s",
                              }}
                              onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.04)"}
                              onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                            >
                              <div style={{ fontSize: 11, color: "#CBD5E1", lineHeight: 1.3 }}>{device.name}</div>
                              <div style={{ fontSize: 9, color: "#475569", marginTop: 2, display: "flex", gap: 8 }}>
                                <span style={{ color: device.color }}>{device.brand}</span>
                                <span>{device.throughput}</span>
                                {device.price > 0 && <span style={{ color: "#10B981" }}>£{device.price}</span>}
                              </div>
                            </div>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ))}
              </div>

              {/* Summary */}
              <div style={{ borderTop: "1px solid rgba(255,255,255,0.06)", padding: 12 }}>
                <div style={{ fontSize: 9, color: "#475569", letterSpacing: "0.1em", marginBottom: 8 }}>INFRA SUMMARY</div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
                  {[
                    { label: "Total Cost", value: `£${totalCost.toLocaleString()}`, color: "#10B981" },
                    { label: "Power Draw", value: `${totalPower}W`, color: "#F59E0B" },
                    { label: "Devices", value: nodes.length, color: "#3B82F6" },
                    { label: "VLANs", value: [...new Set(nodes.filter(n=>n.vlan).map(n=>n.vlan))].length, color: "#8B5CF6" },
                  ].map(m => (
                    <div key={m.label} style={{ background: "rgba(255,255,255,0.03)", borderRadius: 6, padding: "6px 8px" }}>
                      <div style={{ fontSize: 9, color: "#475569" }}>{m.label}</div>
                      <div style={{ fontSize: 13, color: m.color, fontWeight: 700 }}>{m.value}</div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── MAIN CANVAS / PANEL ── */}
        <div style={{ flex: 1, position: "relative", overflow: "hidden" }}>
          <button
            onClick={() => setSidebarOpen(v => !v)}
            style={{
              position: "absolute", left: 8, top: 8, zIndex: 60,
              background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)",
              color: "#94A3B8", width: 28, height: 28, borderRadius: 6, cursor: "pointer",
              fontSize: 12, display: "flex", alignItems: "center", justifyContent: "center",
            }}
          >{sidebarOpen ? "◀" : "▶"}</button>

          {activeTab === "Topology" && (
            <div
              ref={canvasRef}
              className="canvas-bg"
              style={{
                width: "100%", height: "100%", position: "relative",
                cursor: isPanning ? "grabbing" : connectingFrom ? "crosshair" : "default",
                overflow: "hidden",
              }}
              onMouseDown={handleCanvasMouseDown}
              onMouseMove={handleCanvasMouseMove}
              onMouseUp={handleCanvasMouseUp}
              onWheel={handleWheel}
              onContextMenu={e => e.preventDefault()}
            >
              {/* Grid background */}
              <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }}>
                <defs>
                  <pattern id="smallGrid" width={20 * zoom} height={20 * zoom} patternUnits="userSpaceOnUse"
                    x={pan.x % (20 * zoom)} y={pan.y % (20 * zoom)}>
                    <path d={`M ${20 * zoom} 0 L 0 0 0 ${20 * zoom}`} fill="none" stroke="rgba(255,255,255,0.02)" strokeWidth="0.5" />
                  </pattern>
                  <pattern id="bigGrid" width={100 * zoom} height={100 * zoom} patternUnits="userSpaceOnUse"
                    x={pan.x % (100 * zoom)} y={pan.y % (100 * zoom)}>
                    <path d={`M ${100 * zoom} 0 L 0 0 0 ${100 * zoom}`} fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="0.5" />
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#smallGrid)" />
                <rect width="100%" height="100%" fill="url(#bigGrid)" />
              </svg>

              {/* Transform group */}
              <svg
                style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible", pointerEvents: "none" }}
              >
                <g transform={`translate(${pan.x},${pan.y}) scale(${zoom})`}>
                  {/* VLAN zone backgrounds */}
                  {showVlanOverlay && VLANS.map(vlan => {
                    const vlanNodes = nodes.filter(n => n.vlan === vlan.id);
                    if (vlanNodes.length === 0) return null;
                    const xs = vlanNodes.map(n => n.x);
                    const ys = vlanNodes.map(n => n.y);
                    const minX = Math.min(...xs) - 40;
                    const minY = Math.min(...ys) - 40;
                    const maxX = Math.max(...xs) + 80;
                    const maxY = Math.max(...ys) + 80;
                    return (
                      <g key={`vlan-bg-${vlan.id}`}>
                        <rect x={minX} y={minY} width={maxX - minX} height={maxY - minY}
                          rx="12" fill={vlan.color} fillOpacity="0.04"
                          stroke={vlan.color} strokeOpacity="0.2" strokeWidth="1" strokeDasharray="4,4" />
                        <text x={minX + 8} y={minY + 14} fontSize="9" fill={vlan.color} fillOpacity="0.8" fontFamily="monospace">
                          VLAN {vlan.id} — {vlan.name}
                        </text>
                      </g>
                    );
                  })}

                  {/* Edges */}
                  {edges.map(edge => {
                    const x1 = edge.from.x + 24;
                    const y1 = edge.from.y + 24;
                    const x2 = edge.to.x + 24;
                    const y2 = edge.to.y + 24;
                    const isSelected = selectedNode === edge.from.id || selectedNode === edge.to.id;
                    return (
                      <line key={edge.key}
                        x1={x1} y1={y1} x2={x2} y2={y2}
                        stroke={isSelected ? "#3B82F6" : "rgba(255,255,255,0.12)"}
                        strokeWidth={isSelected ? 1.5 : 1}
                        strokeDasharray={isSelected ? "none" : "none"}
                      />
                    );
                  })}

                  {/* Packets */}
                  {packets.map(pkt => {
                    const src = nodes.find(n => n.id === pkt.srcId);
                    const dst = nodes.find(n => n.id === pkt.dstId);
                    if (!src || !dst) return null;
                    const x = (src.x + 24) + (dst.x + 24 - src.x - 24) * pkt.progress;
                    const y = (src.y + 24) + (dst.y + 24 - src.y - 24) * pkt.progress;
                    return (
                      <circle key={pkt.id} cx={x} cy={y} r={2.5}
                        fill={pkt.color} fillOpacity={0.9 - pkt.progress * 0.4}
                      />
                    );
                  })}

                  {/* Connecting preview line */}
                  {connectingFrom && (() => {
                    const src = nodes.find(n => n.id === connectingFrom);
                    if (!src) return null;
                    return <circle cx={src.x + 24} cy={src.y + 24} r={28} fill="none" stroke="#3B82F6" strokeWidth="1.5" strokeDasharray="4,3" opacity="0.6" />;
                  })()}
                </g>
              </svg>

              {/* Nodes as HTML (positioned over SVG) */}
              {nodes.map(node => {
                const vlanColor = node.vlan ? getVlanColor(node.vlan) : "#334155";
                const isSelected = selectedNode === node.id;
                const isConnecting = connectingFrom === node.id;
                return (
                  <div
                    key={node.id}
                    style={{
                      position: "absolute",
                      left: node.x * zoom + pan.x - 4,
                      top: node.y * zoom + pan.y - 4,
                      width: 56 * zoom,
                      height: 72 * zoom,
                      cursor: "pointer",
                      userSelect: "none",
                      zIndex: isSelected ? 20 : 10,
                    }}
                    onMouseDown={e => handleNodeMouseDown(e, node.id)}
                    onContextMenu={e => handleNodeRightClick(e, node.id)}
                  >
                    <div style={{
                      width: 48 * zoom, height: 48 * zoom,
                      background: isSelected ? "rgba(59,130,246,0.15)" : "rgba(15,20,40,0.9)",
                      border: `${isSelected ? 2 : 1}px solid ${isSelected ? "#3B82F6" : isConnecting ? "#10B981" : "rgba(255,255,255,0.1)"}`,
                      borderRadius: 10 * zoom,
                      boxShadow: isSelected ? `0 0 0 3px rgba(59,130,246,0.2), 0 4px 20px rgba(0,0,0,0.5)` : `0 2px 12px rgba(0,0,0,0.4)`,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      position: "relative", overflow: "hidden",
                      transition: "border-color 0.15s, box-shadow 0.15s",
                    }}>
                      {/* VLAN accent */}
                      <div style={{
                        position: "absolute", top: 0, left: 0, right: 0, height: 2 * zoom,
                        background: vlanColor, opacity: 0.7, borderRadius: `${10 * zoom}px ${10 * zoom}px 0 0`,
                      }} />
                      <img
                        src={svgIcon(node.type, node.device?.color || "#3B82F6")}
                        style={{ width: 30 * zoom, height: 30 * zoom, pointerEvents: "none" }}
                        alt=""
                      />
                    </div>
                    <div style={{
                      fontSize: Math.max(8, 9 * zoom), color: "#94A3B8",
                      textAlign: "center", marginTop: 3 * zoom,
                      width: 56 * zoom, overflow: "hidden", textOverflow: "ellipsis",
                      whiteSpace: "nowrap", lineHeight: 1.2,
                    }}>{node.label}</div>
                  </div>
                );
              })}

              {/* Connect mode banner */}
              {connectingFrom && (
                <div style={{
                  position: "absolute", top: 48, left: "50%", transform: "translateX(-50%)",
                  background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.3)",
                  color: "#10B981", padding: "6px 16px", borderRadius: 8, fontSize: 11, zIndex: 80,
                }}>
                  Click a device to connect — or click canvas to cancel
                </div>
              )}

              {/* Zoom controls */}
              <div style={{ position: "absolute", bottom: 16, right: rightPanelOpen ? 300 : 16, display: "flex", flexDirection: "column", gap: 4 }}>
                {[["＋", () => setZoom(z => Math.min(3, z * 1.2))], ["－", () => setZoom(z => Math.max(0.3, z / 1.2))], ["⌂", () => { setZoom(1); setPan({ x: 0, y: 0 }); }]].map(([label, fn]) => (
                  <button key={label} onClick={fn} style={{
                    width: 30, height: 30, background: "rgba(15,20,40,0.95)", border: "1px solid rgba(255,255,255,0.1)",
                    color: "#94A3B8", borderRadius: 6, cursor: "pointer", fontSize: 14, display: "flex",
                    alignItems: "center", justifyContent: "center",
                  }}>{label}</button>
                ))}
                <div style={{ fontSize: 9, color: "#475569", textAlign: "center" }}>{Math.round(zoom * 100)}%</div>
              </div>

              {/* Minimap */}
              <div style={{
                position: "absolute", bottom: 16, left: sidebarOpen ? 256 : 16,
                width: 140, height: 90, background: "rgba(10,14,28,0.9)",
                border: "1px solid rgba(255,255,255,0.08)", borderRadius: 6, overflow: "hidden",
              }}>
                <svg width="140" height="90">
                  {nodes.map(n => (
                    <rect key={n.id}
                      x={4 + (n.x / 900) * 132} y={4 + (n.y / 640) * 82}
                      width={6} height={6} rx={2}
                      fill={n.vlan ? getVlanColor(n.vlan) : "#334155"}
                      opacity={selectedNode === n.id ? 1 : 0.6}
                    />
                  ))}
                  {edges.map(e => (
                    <line key={e.key}
                      x1={4 + (e.from.x / 900) * 132} y1={4 + (e.from.y / 640) * 82}
                      x2={4 + (e.to.x / 900) * 132} y2={4 + (e.to.y / 640) * 82}
                      stroke="rgba(255,255,255,0.15)" strokeWidth={0.5}
                    />
                  ))}
                </svg>
                <div style={{ position: "absolute", bottom: 3, left: 6, fontSize: 8, color: "#475569" }}>MINIMAP</div>
              </div>
            </div>
          )}

          {activeTab === "VLANs" && (
            <div style={{ padding: 24, overflowY: "auto", height: "100%" }}>
              <div style={{ fontSize: 11, color: "#475569", letterSpacing: "0.1em", marginBottom: 16 }}>VLAN SEGMENTATION</div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 12 }}>
                {VLANS.map(vlan => {
                  const vlanNodes = nodes.filter(n => n.vlan === vlan.id);
                  return (
                    <div key={vlan.id} style={{
                      background: "rgba(255,255,255,0.03)", borderRadius: 10,
                      border: `1px solid ${vlan.color}30`, padding: 16,
                    }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                        <div style={{ width: 10, height: 10, borderRadius: "50%", background: vlan.color }} />
                        <span style={{ fontSize: 12, color: "#E2E8F0", fontWeight: 600 }}>VLAN {vlan.id} — {vlan.name}</span>
                      </div>
                      <div style={{ fontSize: 10, color: "#64748B", marginBottom: 8, fontFamily: "monospace" }}>{vlan.subnet}</div>
                      {vlanNodes.length === 0
                        ? <div style={{ fontSize: 10, color: "#334155" }}>No devices assigned</div>
                        : vlanNodes.map(n => (
                          <div key={n.id} style={{
                            fontSize: 10, color: "#94A3B8", padding: "4px 0",
                            borderBottom: "1px solid rgba(255,255,255,0.04)", display: "flex", gap: 8,
                          }}>
                            <span style={{ color: n.device?.color }}>{n.type.toUpperCase()}</span>
                            <span>{n.label}</span>
                          </div>
                        ))
                      }
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === "Rack" && (
            <div style={{ padding: 24, overflowY: "auto", height: "100%" }}>
              <div style={{ fontSize: 11, color: "#475569", letterSpacing: "0.1em", marginBottom: 16 }}>RACK DIAGRAM — 42U</div>
              <div style={{ display: "inline-block", background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 8, padding: "8px 0", minWidth: 360 }}>
                <div style={{ fontSize: 9, color: "#475569", textAlign: "center", marginBottom: 6 }}>UNIT</div>
                {[...Array(24)].map((_, i) => {
                  const rackNode = nodes[i % nodes.length];
                  const isOccupied = i < nodes.filter(n => ["router","switch","server","nas","firewall"].includes(n.type)).length;
                  const rn = nodes.filter(n => ["router","switch","server","nas","firewall"].includes(n.type))[i];
                  return (
                    <div key={i} style={{
                      display: "flex", alignItems: "center", gap: 8,
                      padding: "2px 12px",
                      background: isOccupied && rn ? `${rn.device?.color}08` : "transparent",
                      borderLeft: isOccupied && rn ? `2px solid ${rn.device?.color}60` : "2px solid transparent",
                    }}>
                      <span style={{ fontSize: 9, color: "#334155", width: 20, textAlign: "right" }}>{String(i + 1).padStart(2, "0")}</span>
                      <div style={{ flex: 1, height: 20, borderRadius: 3, background: isOccupied && rn ? `${rn.device?.color}15` : "rgba(255,255,255,0.02)", display: "flex", alignItems: "center", padding: "0 8px" }}>
                        {isOccupied && rn && (
                          <>
                            <span style={{ fontSize: 10, color: "#94A3B8", flex: 1 }}>{rn.label}</span>
                            <span style={{ fontSize: 9, color: rn.device?.color }}>{rn.device?.brand}</span>
                            <span style={{ fontSize: 9, color: "#475569", marginLeft: 8 }}>{rn.device?.power}W</span>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
                <div style={{ padding: "8px 12px", borderTop: "1px solid rgba(255,255,255,0.06)", marginTop: 4, display: "flex", justifyContent: "space-between" }}>
                  <span style={{ fontSize: 9, color: "#475569" }}>TOTAL DRAW</span>
                  <span style={{ fontSize: 11, color: "#F59E0B", fontWeight: 700 }}>{totalPower}W</span>
                </div>
              </div>
            </div>
          )}

          {activeTab === "Analytics" && (
            <div style={{ padding: 24, overflowY: "auto", height: "100%" }}>
              <div style={{ fontSize: 11, color: "#475569", letterSpacing: "0.1em", marginBottom: 16 }}>NETWORK ANALYTICS</div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 12, marginBottom: 20 }}>
                {[
                  { label: "ISP Throughput", value: "923 Mbps", max: 1000, color: "#3B82F6", unit: "Mbps" },
                  { label: "LAN Utilisation", value: "34%", max: 100, color: "#10B981", unit: "%" },
                  { label: "Wi-Fi Clients", value: 14, max: 50, color: "#8B5CF6", unit: "" },
                  { label: "Packet Loss", value: "0.02%", max: 5, color: "#EF4444", unit: "%" },
                ].map(m => (
                  <div key={m.label} style={{ background: "rgba(255,255,255,0.03)", borderRadius: 10, padding: 16, border: "1px solid rgba(255,255,255,0.06)" }}>
                    <div style={{ fontSize: 9, color: "#64748B", marginBottom: 6 }}>{m.label}</div>
                    <div style={{ fontSize: 22, color: m.color, fontWeight: 700, marginBottom: 8 }}>{m.value}</div>
                    <div style={{ height: 3, background: "rgba(255,255,255,0.06)", borderRadius: 2 }}>
                      <div style={{ height: "100%", width: `${parseFloat(m.value)}%`, background: m.color, borderRadius: 2, opacity: 0.7 }} />
                    </div>
                  </div>
                ))}
              </div>
              {/* Fake sparkline chart */}
              <div style={{ background: "rgba(255,255,255,0.03)", borderRadius: 10, padding: 16, border: "1px solid rgba(255,255,255,0.06)" }}>
                <div style={{ fontSize: 10, color: "#64748B", marginBottom: 12 }}>THROUGHPUT — LAST 24H</div>
                <svg width="100%" height="80" style={{ display: "block" }}>
                  {[...Array(48)].map((_, i) => {
                    const h = 20 + Math.random() * 50;
                    return <rect key={i} x={`${(i / 48) * 100}%`} y={80 - h} width="1.8%" height={h} fill="#3B82F6" opacity="0.4" rx="1" />;
                  })}
                </svg>
              </div>
            </div>
          )}

          {activeTab === "AI Assist" && (
            <div style={{ padding: 24, overflowY: "auto", height: "100%" }}>
              <div style={{ fontSize: 11, color: "#475569", letterSpacing: "0.1em", marginBottom: 4 }}>AI NETWORK ASSISTANT</div>
              <div style={{ fontSize: 10, color: "#334155", marginBottom: 16 }}>Powered by NetForge Intelligence Engine</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {AI_SUGGESTIONS.map((s, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.07 }}
                    style={{
                      background: s.severity === "error" ? "rgba(239,68,68,0.06)" : s.severity === "warn" ? "rgba(245,158,11,0.06)" : "rgba(16,185,129,0.06)",
                      border: `1px solid ${s.severity === "error" ? "rgba(239,68,68,0.2)" : s.severity === "warn" ? "rgba(245,158,11,0.2)" : "rgba(16,185,129,0.2)"}`,
                      borderRadius: 8, padding: 14,
                    }}
                  >
                    <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                      <span style={{ fontSize: 16 }}>{s.icon}</span>
                      <div>
                        <div style={{ fontSize: 11, color: "#E2E8F0", fontWeight: 600, marginBottom: 4 }}>{s.title}</div>
                        <div style={{ fontSize: 10, color: "#94A3B8", lineHeight: 1.5 }}>{s.body}</div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "Config" && (
            <div style={{ padding: 24, overflowY: "auto", height: "100%" }}>
              <div style={{ fontSize: 11, color: "#475569", letterSpacing: "0.1em", marginBottom: 16 }}>CONFIGURATION GENERATOR</div>
              <pre style={{
                background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)",
                borderRadius: 8, padding: 16, fontSize: 10, color: "#10B981",
                fontFamily: "monospace", lineHeight: 1.6, whiteSpace: "pre-wrap",
                overflowX: "auto",
              }}>
                {generateConfig(nodes)}
              </pre>
              <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
                {["Copy Config", "Export PDF", "Export BOM"].map(btn => (
                  <button key={btn} style={{
                    background: "rgba(59,130,246,0.1)", border: "1px solid rgba(59,130,246,0.3)",
                    color: "#93C5FD", padding: "6px 14px", borderRadius: 6, cursor: "pointer",
                    fontSize: 10, fontFamily: "monospace",
                  }}>{btn}</button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ── RIGHT PANEL ── */}
        <AnimatePresence>
          {rightPanelOpen && (
            <motion.div
              initial={{ x: 280 }} animate={{ x: 0 }} exit={{ x: 280 }}
              transition={{ type: "spring", stiffness: 400, damping: 40 }}
              style={{
                width: 260, background: "rgba(10,14,28,0.97)", borderLeft: "1px solid rgba(255,255,255,0.06)",
                display: "flex", flexDirection: "column", zIndex: 50, flexShrink: 0,
              }}
            >
              {selectedNodeData ? (
                <>
                  <div style={{ padding: "14px 16px 10px", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                    <div style={{ fontSize: 9, color: "#475569", letterSpacing: "0.1em", marginBottom: 6 }}>DEVICE PROPERTIES</div>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <div style={{
                        width: 40, height: 40, borderRadius: 8,
                        background: `${selectedNodeData.device?.color || "#3B82F6"}15`,
                        border: `1px solid ${selectedNodeData.device?.color || "#3B82F6"}30`,
                        display: "flex", alignItems: "center", justifyContent: "center",
                      }}>
                        <img src={svgIcon(selectedNodeData.type, selectedNodeData.device?.color || "#3B82F6")} style={{ width: 26, height: 26 }} alt="" />
                      </div>
                      <div>
                        <div style={{ fontSize: 11, color: "#E2E8F0", fontWeight: 600 }}>{selectedNodeData.device?.name}</div>
                        <div style={{ fontSize: 9, color: selectedNodeData.device?.color || "#3B82F6" }}>{selectedNodeData.device?.brand}</div>
                      </div>
                    </div>
                  </div>

                  <div style={{ flex: 1, overflowY: "auto", padding: 14 }}>
                    {/* Label */}
                    <div style={{ marginBottom: 12 }}>
                      <div style={{ fontSize: 9, color: "#475569", marginBottom: 4 }}>LABEL</div>
                      <input
                        value={selectedNodeData.label}
                        onChange={e => updateSelectedLabel(e.target.value)}
                        style={{
                          width: "100%", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)",
                          borderRadius: 6, padding: "5px 8px", color: "#E2E8F0", fontSize: 11, fontFamily: "inherit",
                          outline: "none",
                        }}
                      />
                    </div>

                    {/* VLAN assignment */}
                    <div style={{ marginBottom: 12 }}>
                      <div style={{ fontSize: 9, color: "#475569", marginBottom: 6 }}>VLAN ASSIGNMENT</div>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                        <button onClick={() => updateSelectedVlan(null)} style={{
                          padding: "3px 8px", borderRadius: 4, fontSize: 9, cursor: "pointer",
                          background: !selectedNodeData.vlan ? "rgba(100,116,139,0.2)" : "transparent",
                          border: `1px solid ${!selectedNodeData.vlan ? "#64748B" : "rgba(255,255,255,0.08)"}`,
                          color: !selectedNodeData.vlan ? "#94A3B8" : "#475569", fontFamily: "inherit",
                        }}>None</button>
                        {VLANS.map(v => (
                          <button key={v.id} onClick={() => updateSelectedVlan(v.id)} style={{
                            padding: "3px 8px", borderRadius: 4, fontSize: 9, cursor: "pointer",
                            background: selectedNodeData.vlan === v.id ? `${v.color}20` : "transparent",
                            border: `1px solid ${selectedNodeData.vlan === v.id ? v.color + "80" : "rgba(255,255,255,0.08)"}`,
                            color: selectedNodeData.vlan === v.id ? v.color : "#475569", fontFamily: "inherit",
                          }}>{v.id}</button>
                        ))}
                      </div>
                    </div>

                    {/* Specs */}
                    <div style={{ fontSize: 9, color: "#475569", marginBottom: 6 }}>HARDWARE SPECS</div>
                    {[
                      ["Throughput", selectedNodeData.device?.throughput],
                      ["Ports", selectedNodeData.device?.ports],
                      ["Power", `${selectedNodeData.device?.power}W`],
                      ["Price", selectedNodeData.device?.price > 0 ? `£${selectedNodeData.device?.price}` : "N/A"],
                      ["Wi-Fi", selectedNodeData.device?.wifi || "N/A"],
                    ].map(([k, v]) => (
                      <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "4px 0", borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                        <span style={{ fontSize: 10, color: "#475569" }}>{k}</span>
                        <span style={{ fontSize: 10, color: "#94A3B8" }}>{v}</span>
                      </div>
                    ))}

                    {/* Connections */}
                    <div style={{ marginTop: 14 }}>
                      <div style={{ fontSize: 9, color: "#475569", marginBottom: 6 }}>CONNECTIONS ({selectedNodeData.connections.length})</div>
                      {selectedNodeData.connections.map(cid => {
                        const cn = nodes.find(n => n.id === cid);
                        return cn ? (
                          <div key={cid} style={{ fontSize: 10, color: "#64748B", padding: "3px 0", display: "flex", gap: 6 }}>
                            <span style={{ color: cn.device?.color }}>{cn.type}</span>
                            <span>{cn.label}</span>
                          </div>
                        ) : null;
                      })}
                      <button
                        onClick={() => { setConnectingFrom(selectedNodeData.id); setActiveTab("Topology"); }}
                        style={{
                          marginTop: 8, width: "100%", background: "rgba(16,185,129,0.08)",
                          border: "1px solid rgba(16,185,129,0.2)", color: "#10B981",
                          padding: "6px", borderRadius: 6, cursor: "pointer", fontSize: 10, fontFamily: "inherit",
                        }}
                      >+ Add Connection</button>
                    </div>
                  </div>

                  <div style={{ padding: 12, borderTop: "1px solid rgba(255,255,255,0.06)" }}>
                    <button
                      onClick={() => {
                        setNodes(prev => {
                          const filtered = prev.filter(n => n.id !== selectedNodeData.id);
                          return filtered.map(n => ({ ...n, connections: n.connections.filter(c => c !== selectedNodeData.id) }));
                        });
                        setSelectedNode(null);
                      }}
                      style={{
                        width: "100%", background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)",
                        color: "#F87171", padding: "6px", borderRadius: 6, cursor: "pointer", fontSize: 10, fontFamily: "inherit",
                      }}
                    >Remove Device</button>
                  </div>
                </>
              ) : (
                <div style={{ padding: 20, color: "#334155", fontSize: 10, lineHeight: 1.7 }}>
                  <div style={{ fontSize: 9, letterSpacing: "0.1em", color: "#475569", marginBottom: 12 }}>INSPECTOR</div>
                  <div>Select a device on the topology to inspect and configure it.</div>
                  <div style={{ marginTop: 12, color: "#2D3A4E" }}>
                    Right-click any device for context actions including connect, delete, and assign VLAN.
                  </div>
                  <div style={{ marginTop: 20, fontSize: 9, letterSpacing: "0.1em", color: "#475569", marginBottom: 8 }}>KEYBOARD SHORTCUTS</div>
                  {[["Scroll", "Zoom in/out"], ["Drag canvas", "Pan"], ["Drag device", "Reposition"], ["Right-click", "Context menu"]].map(([k, v]) => (
                    <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "3px 0", borderBottom: "1px solid rgba(255,255,255,0.03)" }}>
                      <span style={{ color: "#475569" }}>{k}</span>
                      <span style={{ color: "#334155" }}>{v}</span>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        <button
          onClick={() => setRightPanelOpen(v => !v)}
          style={{
            position: "absolute", right: rightPanelOpen ? 266 : 8, top: 64, zIndex: 60,
            background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)",
            color: "#94A3B8", width: 28, height: 28, borderRadius: 6, cursor: "pointer",
            fontSize: 12, display: "flex", alignItems: "center", justifyContent: "center",
            transition: "right 0.3s",
          }}
        >{rightPanelOpen ? "▶" : "◀"}</button>
      </div>

      {/* ── CONTEXT MENU ── */}
      <AnimatePresence>
        {contextMenu && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            style={{
              position: "fixed", left: contextMenu.x, top: contextMenu.y,
              background: "rgba(10,14,28,0.98)", border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: 8, zIndex: 200, overflow: "hidden", minWidth: 160,
              boxShadow: "0 8px 32px rgba(0,0,0,0.6)",
              backdropFilter: "blur(20px)",
            }}
          >
            {[
              ["Select", "select", "#94A3B8"],
              ["Connect to...", "connect", "#10B981"],
              ["Delete", "delete", "#EF4444"],
            ].map(([label, action, color]) => (
              <div
                key={action}
                onClick={() => handleContextAction(action)}
                style={{
                  padding: "8px 14px", fontSize: 11, color, cursor: "pointer",
                  borderBottom: "1px solid rgba(255,255,255,0.04)",
                  transition: "background 0.1s",
                }}
                onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.05)"}
                onMouseLeave={e => e.currentTarget.style.background = "transparent"}
              >{label}</div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
