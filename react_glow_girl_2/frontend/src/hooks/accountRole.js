export function getAccountRole(usuario) {
  const rol = String(usuario?.rol || '').trim().toLowerCase();

  if (['admin', 'administrador', 'salon_manager', 'salon manager'].includes(rol)) {
    return 'manager';
  }
  if (['especialista', 'trabajador', 'beauty_specialist'].includes(rol)) {
    return 'specialist';
  }
  if (['cliente', 'client'].includes(rol)) {
    return 'client';
  }

  return null;
}
