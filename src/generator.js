// Local prompt-to-Sculta-Pipe starter generator.
// Deterministic keyword/template matching. No cloud AI or API key is used.
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v))

export function promptToPipe(prompt, options = {}) {
  const p = (prompt || '').toLowerCase()
  const c = options.color || [0.12, 0.78, 0.93]
  const material = `mat("tf_alloy", color=(${c.map(v => Number(v).toFixed(3)).join(',')}), metallic=0.62, roughness=0.28)`
  const finish = `| ${material}`
  let name = 'Custom Block'
  let code = ''

  // Keep templates to Sculta's documented core primitives and operations.
  if (/phone|smartphone|mobile|iphone|android/.test(p)) {
    name = 'Smartphone Body'
    code = `units("mm")
phone = box(72, 150, 8) | bevel(3) ${finish}`
  } else if (/mug|cup|coffee/.test(p)) {
    name = 'Coffee Mug'
    code = `units("mm")
mug = cyl(38, 65) | shell(3) | bevel(1.5) ${finish}`
  } else if (/table|desk/.test(p)) {
    name = 'Table Top'
    code = `units("mm")
table_top = box(140, 90, 8) | bevel(2) ${finish}`
  } else if (/chair|seat/.test(p)) {
    name = 'Chair Seat'
    code = `units("mm")
chair_seat = box(55, 55, 7) | bevel(2) ${finish}`
  } else if (/gear|cog/.test(p)) {
    name = 'Mechanical Gear Blank'
    const teeth = clamp(Number((p.match(/(\d+)\s*teeth?/) || [])[1]) || 12, 6, 24)
    code = `units("mm")
gear_blank = cyl(42, 8) | cut(cyl(9, 12)) ${finish}
# Requested tooth count: ${teeth}. Add radial tooth features in the editable script.`
  } else if (/nut|hex/.test(p)) {
    name = 'Hex Nut Blank'
    code = `units("mm")
nut_blank = cyl(22, 12) | cut(cyl(10, 18)) | bevel(0.8) ${finish}`
  } else if (/bolt|screw/.test(p)) {
    name = 'Bolt Shaft'
    code = `units("mm")
bolt_shaft = cyl(5, 34) | bevel(0.5) ${finish}`
  } else if (/vase|flower/.test(p)) {
    name = 'Vase Body'
    code = `units("mm")
vase = cyl(24, 70) | shell(2) | bevel(2) ${finish}`
  } else if (/box|enclosure|case|container/.test(p)) {
    name = 'Electronics Enclosure'
    code = `units("mm")
enclosure = box(90, 60, 28) | bevel(3) | shell(2) ${finish}`
  } else {
    name = 'Neon Block'
    code = `units("mm")
main = box(60, 42, 32) | bevel(4) ${finish}`
  }
  return { name, code, note: 'Generated locally from built-in templates. Edit the Sculta-Pipe script for precise dimensions and features.' }
}