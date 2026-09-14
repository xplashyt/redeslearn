export interface FilaSubred {
  prefijo: string;
  mascara: string;
  comodin: string;
  bloque: number;
  hosts: string;
  uso: string;
}

/**
 * Tabla de subneteo IPv4. Los hosts usables son 2^(32-prefijo) - 2, salvo /31
 * (RFC 3021, enlaces punto a punto) y /32 (una sola dirección).
 */
export const SUBREDES: FilaSubred[] = [
  {
    prefijo: "/16",
    mascara: "255.255.0.0",
    comodin: "0.0.255.255",
    bloque: 65536,
    hosts: "65.534",
    uso: "Rango completo de una sede grande",
  },
  {
    prefijo: "/22",
    mascara: "255.255.252.0",
    comodin: "0.0.3.255",
    bloque: 1024,
    hosts: "1.022",
    uso: "Cuatro /24 juntos para resumir rutas",
  },
  {
    prefijo: "/23",
    mascara: "255.255.254.0",
    comodin: "0.0.1.255",
    bloque: 512,
    hosts: "510",
    uso: "Cuando un /24 se quedó corto",
  },
  {
    prefijo: "/24",
    mascara: "255.255.255.0",
    comodin: "0.0.0.255",
    bloque: 256,
    hosts: "254",
    uso: "La VLAN de siempre",
  },
  {
    prefijo: "/25",
    mascara: "255.255.255.128",
    comodin: "0.0.0.127",
    bloque: 128,
    hosts: "126",
    uso: "Partir un /24 en dos",
  },
  {
    prefijo: "/26",
    mascara: "255.255.255.192",
    comodin: "0.0.0.63",
    bloque: 64,
    hosts: "62",
    uso: "Piso o área con pocos equipos",
  },
  {
    prefijo: "/27",
    mascara: "255.255.255.224",
    comodin: "0.0.0.31",
    bloque: 32,
    hosts: "30",
    uso: "Servidores o impresoras",
  },
  {
    prefijo: "/28",
    mascara: "255.255.255.240",
    comodin: "0.0.0.15",
    bloque: 16,
    hosts: "14",
    uso: "Bloque público pequeño del proveedor",
  },
  {
    prefijo: "/29",
    mascara: "255.255.255.248",
    comodin: "0.0.0.7",
    bloque: 8,
    hosts: "6",
    uso: "DMZ chica",
  },
  {
    prefijo: "/30",
    mascara: "255.255.255.252",
    comodin: "0.0.0.3",
    bloque: 4,
    hosts: "2",
    uso: "Enlace entre dos routers",
  },
  {
    prefijo: "/31",
    mascara: "255.255.255.254",
    comodin: "0.0.0.1",
    bloque: 2,
    hosts: "2",
    uso: "Punto a punto sin desperdicio (RFC 3021)",
  },
  {
    prefijo: "/32",
    mascara: "255.255.255.255",
    comodin: "0.0.0.0",
    bloque: 1,
    hosts: "1",
    uso: "Un host suelto o un loopback",
  },
];

export const RANGOS_PRIVADOS =
  "Privados (RFC 1918): 10.0.0.0/8 · 172.16.0.0/12 · 192.168.0.0/16. Enlace local: 169.254.0.0/16 — puede aparecer por autoconfiguración cuando no se obtiene una concesión DHCP.";

export interface FilaPuerto {
  puerto: string;
  transporte: string;
  servicio: string;
  nota: string;
}

export const PUERTOS: FilaPuerto[] = [
  { puerto: "20 / 21", transporte: "TCP", servicio: "FTP", nota: "Datos y control, en texto plano" },
  { puerto: "22", transporte: "TCP", servicio: "SSH / SFTP", nota: "Consola remota cifrada" },
  { puerto: "23", transporte: "TCP", servicio: "Telnet", nota: "Sin cifrar: no lo dejes abierto" },
  { puerto: "25", transporte: "TCP", servicio: "SMTP", nota: "Muchos ISP lo bloquean de salida" },
  { puerto: "53", transporte: "TCP y UDP", servicio: "DNS", nota: "Consultas sobre UDP o TCP; TCP también para transferencias de zona" },
  { puerto: "67 / 68", transporte: "UDP", servicio: "DHCP", nota: "67 servidor, 68 cliente" },
  { puerto: "80", transporte: "TCP", servicio: "HTTP", nota: "Sin cifrar" },
  { puerto: "123", transporte: "UDP", servicio: "NTP", nota: "Sin hora correcta fallan certificados y logs" },
  { puerto: "143 / 993", transporte: "TCP", servicio: "IMAP", nota: "993 es el cifrado" },
  { puerto: "161 / 162", transporte: "UDP", servicio: "SNMP", nota: "161 consulta, 162 trap" },
  { puerto: "389 / 636", transporte: "TCP", servicio: "LDAP", nota: "636 sobre TLS" },
  { puerto: "443", transporte: "TCP y UDP", servicio: "HTTPS", nota: "UDP 443 es QUIC / HTTP-3" },
  { puerto: "445", transporte: "TCP", servicio: "SMB", nota: "Carpetas compartidas: nunca hacia internet" },
  { puerto: "3389", transporte: "TCP", servicio: "RDP", nota: "Escritorio remoto: detrás de VPN" },
  { puerto: "5060 / 5061", transporte: "UDP y TCP", servicio: "SIP", nota: "Señalización de voz; la voz va por RTP" },
];

export interface Par {
  pin: number;
  nombre: string;
  clase: string;
}

/**
 * Código de colores T568B, pin por pin. `clase` es el color de relleno de la
 * franja; los pares "blanco/x" se dibujan rayados en el componente.
 */
export const PARES_T568B: Par[] = [
  { pin: 1, nombre: "Blanco / naranja", clase: "bg-naranja" },
  { pin: 2, nombre: "Naranja", clase: "bg-naranja" },
  { pin: 3, nombre: "Blanco / verde", clase: "bg-link" },
  { pin: 4, nombre: "Azul", clase: "bg-parazul" },
  { pin: 5, nombre: "Blanco / azul", clase: "bg-parazul" },
  { pin: 6, nombre: "Verde", clase: "bg-link" },
  { pin: 7, nombre: "Blanco / café", clase: "bg-parcafe" },
  { pin: 8, nombre: "Café", clase: "bg-parcafe" },
];

/** Los pines rayados (el par blanco) del T568B. */
export const PINES_RAYADOS = [1, 3, 5, 7];
