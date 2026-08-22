export interface Plan {
  id: string;
  name: string;
  priceCOP: number;
  /** Cada módulo ocupa un puerto del panel del hero. */
  modules: number;
  summary: string;
  includes: string[];
  popular?: boolean;
  horasVideo: number;
  /** Prácticas guiadas: cada una termina con algo que enciende o responde. */
  practicas: number;
  equipo: string;
  nivel: string;
}

export const PLANS: Plan[] = [
  {
    id: "rdl-inicio",
    name: "Cableado y direccionamiento",
    priceCOP: 2000,
    modules: 6,
    summary:
      "Qué pasa físicamente entre dos equipos y cómo se reparten las direcciones IPv4.",
    includes: [
      "Ponchado T568B y por qué el cruzado ya casi no se usa",
      "Categorías 5e, 6 y 6A: distancia real y velocidad real",
      "Direcciones IPv4, máscara y puerta de enlace, sin fórmulas mágicas",
      "Subneteo a mano: /24 hasta /30 con la tabla al lado",
      "DHCP, DNS y qué revisar cuando 'no hay internet'",
      "ping, tracert e ipconfig leídos línea por línea",
    ],
    horasVideo: 4,
    practicas: 9,
    equipo: "Un computador. Si quieres ponchar: 2 m de UTP, 4 conectores y una ponchadora.",
    nivel: "Desde cero",
  },
  {
    id: "rdl-medio",
    name: "Switching y enrutamiento",
    priceCOP: 69900,
    modules: 8,
    summary:
      "Armar una red con varias VLAN, sacarla a internet y entender por dónde va cada paquete.",
    includes: [
      "Tabla MAC, dominios de colisión y de difusión",
      "VLAN, puertos de acceso y troncal 802.1Q",
      "Enrutamiento entre VLAN con router-on-a-stick",
      "Rutas estáticas, ruta por defecto y métrica",
      "NAT/PAT: por qué tu casa entera sale con una sola IP pública",
      "STP en cristiano: qué evita y cómo se ve cuando falla",
      "Wi-Fi: canales, 2.4 vs 5 GHz y potencia mal puesta",
      "Wireshark: filtrar, seguir un flujo y probar una hipótesis",
    ],
    popular: true,
    horasVideo: 7,
    practicas: 14,
    equipo: "Un computador con 8 GB de RAM para el simulador de topologías.",
    nivel: "Necesita lo del primer curso",
  },
  {
    id: "rdl-pro",
    name: "Redes empresariales y seguridad",
    priceCOP: 494900,
    modules: 10,
    summary:
      "Diseñar, documentar y defender una red de varias sedes que otra persona tendrá que mantener.",
    includes: [
      "Plan de direccionamiento por sede y por servicio",
      "OSPF de área única: vecinos, costo y convergencia",
      "BGP visto desde el cliente: qué le pides al proveedor",
      "Listas de control de acceso y segmentación por VLAN",
      "Firewall con estado: zonas, políticas y NAT de destino",
      "VPN sitio a sitio y de acceso remoto: qué se negocia y en qué orden",
      "Alta disponibilidad: enlaces redundantes y gateway virtual",
      "QoS para voz: cuánto retardo y jitter aguanta una llamada",
      "Monitoreo con SNMP y syslog: qué alarma sí vale la pena",
      "Documentación y etiquetado que sobrevive a tu renuncia",
    ],
    horasVideo: 9,
    practicas: 18,
    equipo: "Simulador y, opcional, un router usado con OpenWrt para las prácticas de firewall.",
    nivel: "Necesita saber enrutar",
  },
];

export function getPlan(id: string): Plan | undefined {
  return PLANS.find((plan) => plan.id === id);
}

export function totalModulos(plans: Plan[]): number {
  return plans.reduce((suma, plan) => suma + plan.modules, 0);
}

const formateador = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  maximumFractionDigits: 0,
});

export function formatCOP(valor: number): string {
  return formateador.format(valor);
}

/** Número de puerto con dos dígitos, como el rótulo serigrafiado del panel. */
export function numeroPuerto(indice: number): string {
  return String(indice + 1).padStart(2, "0");
}
