export function textLeaves(value: unknown): string[] {
  const found: string[] = [];
  function visit(item: unknown) {
    if (typeof item === "string" && item.trim()) found.push(item);
    else if (Array.isArray(item)) item.forEach(visit);
    else if (item && typeof item === "object") Object.values(item).forEach(visit);
  }
  visit(value);
  return [...new Set(found)];
}

// Conserva los detalles de diagnóstico, pero nunca un campo sensible devuelto por la API.
export function safeDiagnostic(value: unknown, sensitive: string[] = []): unknown {
  if (typeof value === "string") {
    let text = value;
    for (const secret of sensitive.filter(Boolean)) text = text.split(secret).join("[oculto]");
    return text.replace(/\b(?:\d[ -]?){13,19}\b/g, "[tarjeta oculta]");
  }
  if (Array.isArray(value)) return value.map((item) => safeDiagnostic(item, sensitive));
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([key, item]) => [key,
    /^(number|card_number|cvc|cvv|token|payload|acceptance_token|accept_personal_auth|signature|authorization|private_key)$/i.test(key)
      ? "[oculto]" : safeDiagnostic(item, sensitive),
  ]));
  return value;
}

export class PaymentError extends Error {
  constructor(message: string, public details: string[] = [], public uncertain = false, public httpStatus = 502) {
    super(message);
    this.name = "PaymentError";
  }
}

export function rejectionInfo(message?: string | null, status?: string) {
  const normalized = (message ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  if (/ws05|por motivos de seguridad/.test(normalized)) return {
    title: "Pago rechazado por seguridad",
    advice: "Este código no significa necesariamente que falten fondos ni confirma que exista fraude. Corrige los datos o prueba una sola vez con otra tarjeta. Si continúa, escríbenos con la referencia.",
  };
  if (/tarjeta.*no.*admitida.*sandbox|tarjeta.*no.*admitida.*ambiente/.test(normalized)) return {
    title: "Tarjeta no admitida en este ambiente",
    advice: "El ambiente de pruebas requiere una tarjeta de prueba de Wompi. Para cobrar tarjetas reales, el comercio debe configurar sus llaves de producción.",
  };
  if (/transaccion fue rechazada.*sandbox/.test(normalized)) return {
    title: "Pago de prueba rechazado", advice: "Este es un rechazo simulado del ambiente de pruebas.",
  };
  const reasons: Array<[RegExp, string, string]> = [
    [/fondos insuficientes|cupo insuficiente|saldo insuficiente|insufficient funds/, "Pago rechazado por fondos o cupo", "Revisa el saldo o el cupo disponible antes de intentarlo otra vez."],
    [/fraude|suspected fraud/, "Wompi reporta una sospecha de fraude", "Consulta con tu banco antes de hacer otro intento. Una sospecha no confirma fraude."],
    [/cvc|cvv|codigo de seguridad/, "Revisa el código de seguridad", "Corrige el CVC/CVV de tu tarjeta."],
    [/vencida|expired card/, "Tarjeta vencida", "Revisa el vencimiento o utiliza otra tarjeta."],
    [/bloqueada|restringida|restricted card/, "Tarjeta bloqueada o restringida", "Consulta con tu banco si la tarjeta está habilitada para esta compra."],
    [/no permitida|not allowed/, "Operación no permitida", "Consulta con tu banco las operaciones habilitadas para tu tarjeta."],
    [/contact.*banco|contact.*bank/, "Consulta con tu banco", "Comparte con tu banco el mensaje y la referencia de este intento."],
  ];
  for (const [pattern, title, advice] of reasons) if (pattern.test(normalized)) return { title, advice };
  return { title: status === "DECLINED" ? "Pago no aprobado" : "Resultado del intento", advice: "Revisa el detalle del resultado. Si necesitas ayuda, escríbenos con la referencia." };
}
