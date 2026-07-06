/**
 * Generates 2015-2019 work orders and merges with curated 2020-2025 data.
 * Run: node scripts/generate-work-orders.mjs
 */

import { writeFileSync } from 'fs'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

const EARLY_TEMPLATES = [
  { failureType: 'PM', component: 'Compressor', actionTaken: 'Annual inspection, oil analysis, vibration baseline', summary: 'Annual compressor PM. Oil analysis clean, vibration baseline recorded for trending.' },
  { failureType: 'PM', component: 'Condenser', actionTaken: 'Tube inspection, strainer cleaning', summary: 'Fall condenser PM. Tubes fair condition, strainers cleaned, approach temp normal.' },
  { failureType: 'PM', component: 'Evaporator', actionTaken: 'Tube inspection, water box check', summary: 'Spring evaporator PM. No fouling observed, water box gaskets intact.' },
  { failureType: 'PM', component: 'Motor', actionTaken: 'Megger test, starter contact inspection', summary: 'Motor annual PM. Insulation resistance excellent, starter contacts lightly pitted but serviceable.' },
  { failureType: 'PM', component: 'Oil System', actionTaken: 'Oil change, filter replacement', summary: 'Semi-annual oil service. Oil changed, filter replaced, level correct.' },
  { failureType: 'PM', component: 'Controls', actionTaken: 'Safety cutout test, BAS point verification', summary: 'Controls PM. All safeties passed, BAS trending confirmed for key points.' },
  { failureType: 'PM', component: 'Refrigerant System', actionTaken: 'Leak survey, charge level recorded', summary: 'Annual refrigerant check. Charge at design, electronic leak detector survey negative.' },
  { failureType: 'Electrical', component: 'Motor', actionTaken: 'Replaced starter contactor', summary: 'No start on call. Contactor coil open. Replaced contactor — first documented contactor failure on CH-401.' },
  { failureType: 'Electrical', component: 'Motor', actionTaken: 'Replaced motor space heaters', summary: 'Moisture in motor windings after shutdown season. Replaced space heaters, megger readings recovered.' },
  { failureType: 'Electrical', component: 'Controls', actionTaken: 'Replaced control fuse block', summary: 'Intermittent 24V loss. Fuse block heat damage. Replaced block and fuses.' },
  { failureType: 'Mechanical', component: 'Condenser', actionTaken: 'Chemical tube cleaning', summary: 'Approach temp elevated entering summer. Moderate tube fouling. Chemical clean completed.' },
  { failureType: 'Mechanical', component: 'Compressor', actionTaken: 'Adjusted IGV linkage', summary: 'Capacity hunting at 40% load. IGV linkage slack. Adjusted per field service guide.' },
  { failureType: 'Mechanical', component: 'Oil System', actionTaken: 'Replaced oil filter, topped off', summary: 'Oil filter differential high. Replaced element, oil topped to sight glass.' },
  { failureType: 'Mechanical', component: 'Evaporator', actionTaken: 'Replaced water box bolts and gasket', summary: 'Slow leak at evaporator head. Corroded bolts and gasket. Replaced hardware and gasket set.' },
  { failureType: 'Controls', component: 'Sensors', actionTaken: 'Replaced CHWS temperature sensor', summary: 'BAS invalid temp alarm. CHWS sensor failed. First sensor replacement at this location.' },
  { failureType: 'Controls', component: 'Sensors', actionTaken: 'Calibrated discharge pressure transducer', summary: 'Discharge pressure drift vs gauge. Calibrated in place — deferred replacement.' },
  { failureType: 'Controls', component: 'Controls', actionTaken: 'Replaced microprocessor board battery', summary: 'Control panel memory fault on power cycle. RTC battery dead. Replaced battery, reloaded setpoints.' },
  { failureType: 'Controls', component: 'Controls', actionTaken: 'Replaced start relay', summary: 'Chiller start command but no crank. Start relay contacts welded. Replaced relay.' },
  { failureType: 'Refrigerant', component: 'Refrigerant System', actionTaken: 'Repaired Schrader valve, added 12 lbs R-134a', summary: 'Low suction pressure trend. Leak at gauge port valve. Repaired and recharged.' },
  { failureType: 'Refrigerant', component: 'Refrigerant System', actionTaken: 'Replaced liquid line solenoid coil', summary: 'Chiller pump-down failure. Solenoid coil burned. Replaced coil, leak tested.' },
  { failureType: 'Electrical', component: 'Motor', actionTaken: 'Tightened lug connections on VFD', summary: 'VFD phase loss fault. Loose input lug found during annual inspection. Corrected torque.' },
  { failureType: 'Mechanical', component: 'Condenser', actionTaken: 'Brushed tubes, zinc anodes replaced', summary: 'Condenser head removed for inspection. Light scale, anodes depleted. Brushed and new anodes installed.' },
  { failureType: 'Controls', component: 'Sensors', actionTaken: 'Replaced condenser flow switch', summary: 'False low-flow trip. Paddle switch corroded. Replaced with stainless model.' },
  { failureType: 'PM', component: 'Motor', actionTaken: 'Coupling alignment, vibration survey', summary: 'Mid-life motor service. Coupling aligned, vibration survey within limits.' },
  { failureType: 'Mechanical', component: 'Compressor', actionTaken: 'Non-destructive eddy current test on tubes', summary: 'Five-year compressor inspection. ECT on condenser tubes — no pitting beyond acceptable.' },
]

const CURATED_2020_2025 = [
  { id: 'WO-2020-0142', date: '2020-02-18', failureType: 'PM', component: 'Compressor', actionTaken: 'Inspected bearings, checked oil level, vibration test', summary: 'Annual PM on compressor. Oil level normal, vibration within spec. Replaced oil filter element.' },
  { id: 'WO-2020-0210', date: '2020-04-05', failureType: 'PM', component: 'Condenser', actionTaken: 'Spring PM — strainer cleaning, water flow check', summary: 'Spring condenser PM. Cleaned Y-strainers on condenser water loop. Verified design flow rate of 2400 GPM.' },
  { id: 'WO-2020-0311', date: '2020-03-22', failureType: 'Controls', component: 'Sensors', actionTaken: 'Replaced chilled water supply temp sensor', summary: 'BAS alarm for invalid CHWS temp reading. Sensor reading erratic and out of range. Replaced sensor and recalibrated BAS point.' },
  { id: 'WO-2020-0455', date: '2020-06-18', failureType: 'Mechanical', component: 'Evaporator', actionTaken: 'Replaced evaporator water box gasket', summary: 'Water leak at evaporator water box cover. Gasket deteriorated. Replaced gasket and torqued cover bolts to spec.' },
  { id: 'WO-2020-0587', date: '2020-05-14', failureType: 'Mechanical', component: 'Condenser', actionTaken: 'Chemical cleaning of condenser tubes', summary: 'High condenser approach temperature noted during peak load. Tubes showed moderate fouling. Chemical clean performed, approach temp improved 3°F.' },
  { id: 'WO-2020-0633', date: '2020-08-02', failureType: 'Controls', component: 'Controls', actionTaken: 'Reprogrammed BAS setpoints after campus load study', summary: 'Campus load study recommended CHWS reset schedule change. Updated BAS programming for optimal reset curve.' },
  { id: 'WO-2020-0744', date: '2020-07-08', failureType: 'Electrical', component: 'Motor', actionTaken: 'Replaced starter contactor, tested motor windings', summary: 'Chiller failed to start on call. Starter contactor pitted and not pulling in. Replaced contactor, megger test on motor passed.' },
  { id: 'WO-2020-0923', date: '2020-09-19', failureType: 'Refrigerant', component: 'Refrigerant System', actionTaken: 'Leak check, repaired Schrader valve, recharged', summary: 'Low refrigerant alarm. Found leak at gauge port Schrader valve. Repaired and added 15 lbs R-134a to reach design charge.' },
  { id: 'WO-2020-1105', date: '2020-11-03', failureType: 'PM', component: 'Oil System', actionTaken: 'Oil analysis, replaced oil filter, topped off oil', summary: 'Semi-annual oil system PM. Oil analysis showed elevated copper particles. Changed oil filter, scheduled follow-up analysis.' },
  { id: 'WO-2021-0045', date: '2021-01-28', failureType: 'Controls', component: 'Controls', actionTaken: 'Replaced failed relay on panel, tested sequence', summary: 'Chiller short-cycled three times overnight. Found stuck relay on control panel causing false start signal. Replaced relay, verified start/stop sequence.' },
  { id: 'WO-2021-0198', date: '2021-03-15', failureType: 'PM', component: 'Evaporator', actionTaken: 'Inspected tubes, checked approach temperature', summary: 'Spring PM on evaporator. Tube condition good, no fouling observed. Approach temperature within normal range.' },
  { id: 'WO-2021-0244', date: '2021-04-02', failureType: 'Refrigerant', component: 'Refrigerant System', actionTaken: 'Added 5 lbs refrigerant, no leak found', summary: 'Slight charge deficiency noted during PM. Added 5 lbs R-134a. Bubble test on all fittings — no leak detected.' },
  { id: 'WO-2021-0367', date: '2021-04-22', failureType: 'Mechanical', component: 'Compressor', actionTaken: 'Adjusted guide vane linkage, lubricated bearings', summary: 'Surge detected at 65% load. Guide vane linkage found loose causing hunting. Adjusted linkage and lubricated per OEM spec.' },
  { id: 'WO-2021-0412', date: '2021-05-20', failureType: 'Electrical', component: 'Motor', actionTaken: 'Replaced cooling fan on motor enclosure', summary: 'Motor overtemperature alarm. Cooling fan on TEFC enclosure failed. Replaced fan motor, verified airflow.' },
  { id: 'WO-2021-0521', date: '2021-06-10', failureType: 'Electrical', component: 'Controls', actionTaken: 'Replaced VFD communication cable, reset faults', summary: 'VFD communication fault alarm. Ethernet cable to VFD damaged near conduit entry. Replaced cable and cleared fault history.' },
  { id: 'WO-2021-0578', date: '2021-07-01', failureType: 'Mechanical', component: 'Compressor', actionTaken: 'Lubricated thrust bearing, checked axial play', summary: 'Unusual noise at part load. Inspected thrust bearing — within wear limits. Lubricated and verified axial clearance per manual.' },
  { id: 'WO-2021-0689', date: '2021-07-29', failureType: 'Controls', component: 'Sensors', actionTaken: 'Replaced condenser water return temp sensor', summary: 'Condenser water return temperature reading stuck at 72°F regardless of load. Sensor failed open. Replaced and verified BAS trend.' },
  { id: 'WO-2021-0733', date: '2021-08-16', failureType: 'PM', component: 'Refrigerant System', actionTaken: 'Leak check, recorded charge level, tested safeties', summary: 'Annual refrigerant system check. Charge within 2% of design. All pressure safeties tested and passed.' },
  { id: 'WO-2021-0844', date: '2021-09-14', failureType: 'PM', component: 'Motor', actionTaken: 'Megger test, cleaned air filters, checked amps', summary: 'Fall PM on motor and starter. Insulation resistance good. Cleaned cooling air filters on motor enclosure. Running amps balanced.' },
  { id: 'WO-2021-1012', date: '2021-11-08', failureType: 'Mechanical', component: 'Oil System', actionTaken: 'Replaced oil pump seal, refilled oil', summary: 'Oil pressure low alarm during startup. Oil pump mechanical seal leaking. Replaced seal, refilled oil to proper level, pressure restored.' },
  { id: 'WO-2022-0033', date: '2022-01-20', failureType: 'PM', component: 'Compressor', actionTaken: 'Annual inspection, oil change, vibration analysis', summary: 'Annual compressor PM. Changed oil and filter. Vibration analysis shows slight increase on drive end bearing — monitor next quarter.' },
  { id: 'WO-2022-0176', date: '2022-03-04', failureType: 'Controls', component: 'Sensors', actionTaken: 'Replaced chilled water supply temp sensor', summary: 'Repeat BAS alarm for CHWS temperature. Same sensor location as 2020 failure. Replaced sensor, upgraded to shielded cable run.' },
  { id: 'WO-2022-0223', date: '2022-03-28', failureType: 'Electrical', component: 'Controls', actionTaken: 'Replaced BACnet MSTP wiring segment', summary: 'Intermittent BAS comms loss. Found corroded MSTP wiring in underground conduit. Replaced 200ft segment, comms stable.' },
  { id: 'WO-2022-0345', date: '2022-04-18', failureType: 'Electrical', component: 'Motor', actionTaken: 'Tightened bus connections, replaced thermal overload', summary: 'Intermittent trip on motor thermal overload. Found loose connection on line side of starter. Tightened all bus work, replaced marginal overload heater.' },
  { id: 'WO-2022-0498', date: '2022-06-02', failureType: 'Mechanical', component: 'Condenser', actionTaken: 'Chemical cleaning, inspected water box', summary: 'Approach temperature trending high over 3 weeks. Condenser tubes fouled with biological growth. Chemical treatment and brushing completed.' },
  { id: 'WO-2022-0567', date: '2022-06-28', failureType: 'Controls', component: 'Sensors', actionTaken: 'Replaced flow switch, tested low flow cutout', summary: 'Chiller locked out on low evaporator flow. Flow switch stuck closed. Replaced switch and tested cutout at reduced flow.' },
  { id: 'WO-2022-0667', date: '2022-07-25', failureType: 'Refrigerant', component: 'Refrigerant System', actionTaken: 'Repaired flange gasket, pressure tested, recharged', summary: 'Refrigerant loss detected over 2 weeks. Found leaking gasket on economizer flange. Replaced gasket, held 300 PSI test, recharged system.' },
  { id: 'WO-2022-0712', date: '2022-08-08', failureType: 'PM', component: 'Motor', actionTaken: 'Alignment check, coupling inspection', summary: 'Mid-year motor PM. Coupling in good condition. Minor alignment adjustment made. No vibration issues detected.' },
  { id: 'WO-2022-0812', date: '2022-09-09', failureType: 'PM', component: 'Controls', actionTaken: 'Updated firmware, tested safeties, calibrated setpoints', summary: 'Annual controls PM. Updated chiller module firmware to v4.2.1. Tested all safety cutouts and alarm points. Calibrated CHWS setpoint.' },
  { id: 'WO-2022-0978', date: '2022-11-15', failureType: 'Mechanical', component: 'Evaporator', actionTaken: 'Brushed tubes, treated water side', summary: 'Low evaporator approach on trend. Mild tube fouling on water side. Brushed tubes and added water treatment dosing per chem vendor.' },
  { id: 'WO-2023-0021', date: '2023-01-12', failureType: 'PM', component: 'Oil System', actionTaken: 'Oil analysis, replaced filter, heater inspection', summary: 'Winter PM on oil system. Oil analysis acceptable. Replaced oil filter. Oil heater functioning correctly for cold start conditions.' },
  { id: 'WO-2023-0156', date: '2023-02-28', failureType: 'Controls', component: 'Controls', actionTaken: 'Replaced PLC input module, restored comms', summary: 'Chiller offline — no BAS communication. PLC input module fault LED active. Replaced module, downloaded program, restored comms to BAS.' },
  { id: 'WO-2023-0298', date: '2023-04-11', failureType: 'Electrical', component: 'Motor', actionTaken: 'Replaced starter contactor', summary: 'Chiller would not start — loud hum from starter, no contactor pull-in. Contactor coil failed. Replaced contactor, same issue as WO-2020-0744.' },
  { id: 'WO-2023-0389', date: '2023-05-17', failureType: 'Controls', component: 'Controls', actionTaken: 'Replaced HMI touchscreen, restored local control', summary: 'Local HMI unresponsive — cracked touchscreen from operator impact. Replaced display assembly. Local start/stop restored.' },
  { id: 'WO-2023-0445', date: '2023-05-30', failureType: 'Mechanical', component: 'Compressor', actionTaken: 'Replaced drive end bearing, aligned shaft', summary: 'High vibration trip at full load. Vibration analysis confirmed drive end bearing deterioration. Replaced bearing per OEM, laser aligned.' },
  { id: 'WO-2023-0523', date: '2023-06-22', failureType: 'Mechanical', component: 'Evaporator', actionTaken: 'Replaced refrigerant side relief valve', summary: 'External corrosion on evaporator relief valve. Valve replaced and set to 150 PSI per vessel nameplate.' },
  { id: 'WO-2023-0612', date: '2023-07-18', failureType: 'Controls', component: 'Sensors', actionTaken: 'Replaced discharge pressure transducer, calibrated', summary: 'Discharge pressure reading erratic causing capacity limiting. Transducer output drifting. Replaced transducer and calibrated 0-300 PSI range.' },
  { id: 'WO-2023-0678', date: '2023-08-07', failureType: 'Electrical', component: 'Sensors', actionTaken: 'Repaired sensor wiring harness', summary: 'Intermittent motor amps reading on BAS. Damaged sensor wiring in motor junction box from vibration. Repaired harness and secured with new clamps.' },
  { id: 'WO-2023-0756', date: '2023-08-29', failureType: 'PM', component: 'Condenser', actionTaken: 'Inspected tubes, cleaned strainers', summary: 'Summer PM on condenser loop. Tubes in fair condition. Cleaned condenser water strainers and verified flow rates.' },
  { id: 'WO-2023-0891', date: '2023-10-05', failureType: 'Refrigerant', component: 'Refrigerant System', actionTaken: 'Leak check at economizer, no repair needed', summary: 'Minor refrigerant loss flagged by trend. Full leak check performed. No active leak found — attributed to service valve seating. Monitored 30 days stable.' },
  { id: 'WO-2023-1034', date: '2023-11-20', failureType: 'Electrical', component: 'Controls', actionTaken: 'Replaced 24V control transformer', summary: 'Multiple control circuit faults. 24V transformer output at 18V under load. Replaced transformer, all control circuits restored to nominal voltage.' },
  { id: 'WO-2024-0012', date: '2024-01-08', failureType: 'PM', component: 'Compressor', actionTaken: 'Annual PM — oil change, vibration test, inlet guide vane check', summary: 'Annual compressor service. Oil and filter changed. Post-bearing-replacement vibration now within normal range. IGV operation smooth.' },
  { id: 'WO-2024-0089', date: '2024-02-14', failureType: 'Controls', component: 'Sensors', actionTaken: 'Replaced CHWS temp sensor (3rd replacement at this location)', summary: 'CHWS temperature sensor failed again — third failure at same well location. Replaced sensor and relocated thermowell away from pipe elbow turbulence.' },
  { id: 'WO-2024-0234', date: '2024-03-27', failureType: 'Mechanical', component: 'Oil System', actionTaken: 'Replaced oil pump, changed oil and filter', summary: 'Oil pressure failed to build on start. Oil pump motor running but no pressure. Pump internals worn. Replaced pump assembly, fresh oil charge.' },
  { id: 'WO-2024-0378', date: '2024-05-08', failureType: 'Electrical', component: 'Motor', actionTaken: 'Replaced power fuses, tested VFD output', summary: 'VFD fault on overcurrent during ramp. Found one blown input fuse on line B. Replaced all three fuses as set, VFD output waveforms normal.' },
  { id: 'WO-2024-0456', date: '2024-06-03', failureType: 'PM', component: 'Controls', actionTaken: 'Tested all alarms, verified trending, battery backup check', summary: 'Mid-year controls PM. All 42 alarm points verified. UPS battery replaced on control panel. Trending confirmed in BAS.' },
  { id: 'WO-2024-0512', date: '2024-06-19', failureType: 'Mechanical', component: 'Condenser', actionTaken: 'Emergency tube cleaning during heat wave', summary: 'Chiller tripped on high condenser pressure during 102°F ambient day. Tubes heavily fouled. Emergency chemical clean restored operation same day.' },
  { id: 'WO-2024-0589', date: '2024-07-15', failureType: 'Mechanical', component: 'Oil System', actionTaken: 'Replaced oil heater element', summary: 'Oil too viscous on cold morning start. Oil heater element open-circuited. Replaced element, oil temp reaches 100°F before start enable.' },
  { id: 'WO-2024-0645', date: '2024-07-30', failureType: 'Controls', component: 'Controls', actionTaken: 'Replaced stuck relay, updated alarm logic', summary: 'Chiller short cycling during low load. Same relay circuit as 2021 failure. Replaced relay bank and updated BAS alarm delay logic to reduce nuisance trips.' },
  { id: 'WO-2024-0712', date: '2024-08-22', failureType: 'Controls', component: 'Sensors', actionTaken: 'Replaced entering chilled water temp sensor', summary: 'CHW delta-T calculation error in BAS. Entering chilled water sensor reading 4°F high. Replaced sensor, delta-T calculation corrected.' },
  { id: 'WO-2024-0789', date: '2024-09-12', failureType: 'PM', component: 'Evaporator', actionTaken: 'Tube inspection, water treatment review', summary: 'Fall evaporator PM. Tubes clean. Reviewed water treatment logs with vendor — dosing on track for fall season.' },
  { id: 'WO-2024-0923', date: '2024-10-28', failureType: 'Refrigerant', component: 'Refrigerant System', actionTaken: 'Repaired leaking service valve, recharged 8 lbs', summary: 'Low charge alarm. Leak at main isolation valve stem packing. Repacked valve stem, pressure tested, added 8 lbs R-134a.' },
  { id: 'WO-2024-1056', date: '2024-12-05', failureType: 'PM', component: 'Motor', actionTaken: 'Winter PM — megger, thermography, starter inspection', summary: 'Year-end motor PM. Thermography showed no hot spots. Megger readings stable. Starter contacts in good condition after contactor replacements.' },
  { id: 'WO-2025-0018', date: '2025-01-22', failureType: 'Controls', component: 'Sensors', actionTaken: 'Replaced suction pressure sensor, verified reading', summary: 'Suction pressure reading low compared to gauge. Sensor offset out of calibration range. Replaced sensor and matched to Bourdon gauge reference.' },
  { id: 'WO-2025-0089', date: '2025-02-05', failureType: 'Electrical', component: 'Motor', actionTaken: 'Tightened lug connections, cleaned VFD filters', summary: 'Voltage imbalance alarm on VFD. Found loose lug on input terminal block. Tightened all connections, cleaned VFD air filters.' },
  { id: 'WO-2025-0145', date: '2025-03-10', failureType: 'PM', component: 'Oil System', actionTaken: 'Oil analysis, filter change, checked oil cooler', summary: 'Spring oil system PM. Oil analysis normal — copper levels decreased since bearing replacement. Oil cooler fins cleaned.' },
  { id: 'WO-2025-0278', date: '2025-04-22', failureType: 'Mechanical', component: 'Compressor', actionTaken: 'Adjusted surge line, verified IGV calibration', summary: 'Surge events at 55-60% load during shoulder season. Recalibrated IGV and adjusted surge line per Trane tech bulletin TB-2024-08.' },
  { id: 'WO-2025-0399', date: '2025-05-15', failureType: 'Electrical', component: 'Controls', actionTaken: 'Replaced VFD cooling fan, cleared dust', summary: 'VFD overtemp fault. Cooling fan failed — no airflow through heatsink. Replaced fan, vacuumed enclosure, verified temp under load.' },
]

function seededRandom(seed) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

function pad(n, w = 4) {
  return String(n).padStart(w, '0')
}

function generateEarlyYears() {
  const rand = seededRandom(4012015)
  const orders = []
  let seq = 0

  for (let year = 2015; year <= 2019; year++) {
    const count = 11 + Math.floor(rand() * 3)
    const monthPool = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
    const shuffled = [...monthPool].sort(() => rand() - 0.5)

    for (let i = 0; i < count; i++) {
      const month = shuffled[i % 12]
      const day = 1 + Math.floor(rand() * 26)
      const date = `${year}-${pad(month, 2)}-${pad(day, 2)}`
      const template = EARLY_TEMPLATES[Math.floor(rand() * EARLY_TEMPLATES.length)]
      seq++

      orders.push({
        id: `WO-${year}-${pad(seq)}`,
        date,
        ...template,
      })
    }
  }

  return orders
}

const early = generateEarlyYears()
const all = [...early, ...CURATED_2020_2025].sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id))

console.log(`Total: ${all.length} work orders`)
console.log(`Range: ${all[0].date} → ${all[all.length - 1].date}`)
console.log(`2015-2019: ${early.length}, 2020-2025: ${CURATED_2020_2025.length}`)

const esc = (s) => s.replace(/\\/g, '\\\\').replace(/'/g, "\\'")

const lines = all.map(
  (wo) =>
    `  { id: '${wo.id}', date: '${wo.date}', failureType: '${wo.failureType}', component: '${wo.component}', actionTaken: '${esc(wo.actionTaken)}', summary: '${esc(wo.summary)}' },`
)

const output = `import type { WorkOrder } from '../types'

export const CHILLER_INFO = {
  id: 'CH-401',
  name: 'Centrifugal Chiller CH-401',
  location: 'Utilities Plant East — Building A',
  manufacturer: 'Trane',
  model: 'CVHE Series R',
  capacity: '800 Ton',
  refrigerant: 'R-134a',
  yearInstalled: 2012,
}

/** ${all.length} demo work orders spanning ${all[0].date.slice(0, 4)}–${all[all.length - 1].date.slice(0, 4)} (10 years) */
export const workOrders: WorkOrder[] = [
${lines.join('\n')}
]

export const FAILURE_TYPES = ['PM', 'Electrical', 'Mechanical', 'Controls', 'Refrigerant'] as const
export const COMPONENTS = [
  'Compressor',
  'Controls',
  'Sensors',
  'Oil System',
  'Condenser',
  'Evaporator',
  'Motor',
  'Refrigerant System',
] as const
`

const __dirname = dirname(fileURLToPath(import.meta.url))
writeFileSync(join(__dirname, '../src/data/workOrders.ts'), output)
console.log('Written src/data/workOrders.ts')
