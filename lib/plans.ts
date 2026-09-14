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
    id: "rdl-entrada",
    name: "Cableado y direccionamiento",
    priceCOP: 4000,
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
    id: "rdl-basico",
    name: "VLSM y resumen de rutas",
    priceCOP: 10000,
    modules: 5,
    summary:
      "Subredes de distinto tamaño en la misma red y cómo resumirlas en una sola ruta.",
    includes: [
      "VLSM: por qué usar /24 para todo desperdicia direcciones",
      "Cálculo de hosts usables y broadcast en subredes irregulares",
      "Resumen de rutas (route summarization) y cuándo conviene",
      "De la topología en papel al plan de direccionamiento completo",
      "Verificación del direccionamiento con ping extendido y trace",
    ],
    horasVideo: 5,
    practicas: 9,
    equipo: "Un computador. La tabla de VLSM se trabaja a mano, sin simulador.",
    nivel: "Necesita cableado y direccionamiento básico",
  },
  {
    id: "rdl-inicio",
    name: "Primeros pasos con switches administrables",
    priceCOP: 25000,
    modules: 6,
    summary:
      "Configurar un switch administrable por primera vez, sin dejar la red caída mientras aprendes.",
    includes: [
      "Switch no administrable vs. administrable: qué gana la red",
      "Acceso por consola, SSH y la interfaz web del equipo",
      "VLAN única y asignación de puertos por área",
      "Respaldo y restauración de la configuración",
      "Planear una actualización de firmware y su ventana de mantenimiento",
      "Convenciones de nombres y documentación mínima del equipo",
    ],
    horasVideo: 6,
    practicas: 11,
    equipo: "Un computador con un simulador de topologías compatible; no incluye licencias.",
    nivel: "Necesita cableado y direccionamiento básico",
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
      "VLAN, puertos de acceso, troncal 802.1Q y STP",
      "Enrutamiento entre VLAN con router-on-a-stick",
      "Rutas estáticas, ruta por defecto y métrica",
      "NAT/PAT: por qué tu casa entera sale con una sola IP pública",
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
    id: "rdl-avanzado",
    name: "Seguridad de switches y VLAN",
    priceCOP: 100000,
    modules: 8,
    summary:
      "Todo lo de Switching y enrutamiento, más lo mínimo para que un switch de borde no sea la puerta de entrada de un atacante.",
    includes: [
      "Todo el contenido de Switching y enrutamiento",
      "Port security: limitar cuántas MAC entran por un puerto",
      "DHCP snooping: bloquear un servidor DHCP falso en la red",
      "VLAN de administración separada del tráfico de datos",
      "EtherChannel: agregar enlaces sin perder redundancia",
      "IPv6 básico: direccionamiento y convivencia con IPv4",
      "Troubleshooting metódico: de la capa física a la de aplicación",
    ],
    horasVideo: 8,
    practicas: 15,
    equipo: "Un computador con 8 GB de RAM para el simulador de topologías.",
    nivel: "Necesita Switching y enrutamiento",
  },
  {
    id: "rdl-experto",
    name: "Redes inalámbricas empresariales",
    priceCOP: 150000,
    modules: 9,
    summary:
      "De un router doméstico a una red Wi-Fi que cubre una oficina completa sin zonas muertas.",
    includes: [
      "Todo el contenido de Switching y enrutamiento",
      "Controladoras inalámbricas y puntos de acceso administrados",
      "WPA2/WPA3-Enterprise y autenticación contra un servidor RADIUS",
      "Diseño de cobertura: dónde poner cada punto de acceso y por qué",
      "Diagnóstico de interferencia y saturación de canales",
      "Redes de invitados aisladas del resto de la empresa",
    ],
    horasVideo: 8,
    practicas: 16,
    equipo: "Simulador de topologías; no hace falta hardware inalámbrico real.",
    nivel: "Necesita Switching y enrutamiento",
  },
  {
    id: "rdl-pro",
    name: "Redes empresariales y seguridad",
    priceCOP: 494000,
    modules: 10,
    summary:
      "Diseñar, documentar y defender una red de varias sedes que otra persona tendrá que mantener.",
    includes: [
      "Plan de direccionamiento por sede y por servicio",
      "Enrutamiento: OSPF de área única y relación con el proveedor BGP",
      "Segmentación por VLAN, listas de control de acceso y políticas de firewall",
      "VPN sitio a sitio y de acceso remoto: qué se negocia y en qué orden",
      "Alta disponibilidad: enlaces redundantes y gateway virtual",
      "QoS para voz y monitoreo con SNMP y syslog",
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
