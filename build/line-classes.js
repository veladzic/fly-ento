/* Einteilung der Schnüre für die Filter im Schnur-Ratgeber (von Hand, nach den Angaben der Hersteller).
   ty Typ: WF, DT, L, TT, SP (Spey, Switch, Einhand-Spey), SC (Scandi), SK (Skagit), EU (Euro-Nymph), ST (Schusskopf ohne eigenen Typ)
   sy System: C komplette Schnur mit Runningline, H einzelner Kopf, M Multi-Tip (Körper mit wechselbarer Spitze), V nimmt Versi-/Polyleader
   ds Dichte: F schwimmend, I intermediate (bis etwa 2 ips), ST nur der vordere Teil sinkt, der Rest des Kopfs schwimmt, FS der ganze Kopf sinkt */
"use strict";
const KIND_TY = {"WF": ["WF"], "Indicator": ["WF"], "DT": ["DT"], "Level": ["L"], "Triangle Taper": ["TT"], "Skagit head": ["SK"], "Scandi head": ["SC"], "Single-hand scandi head": ["SC"],
  "Integrated spey": ["SP"], "Switch": ["SP"], "Single-hand spey": ["SP"], "Euro nymph": ["EU"], "Shooting head": ["ST"]};
const TY = {
  "RIO Elite Integrated Skagit Max Power": "SP SK", "RIO Elite Integrated Skagit Mini Max Power": "SP SK", "RIO Elite Greased Line 40+": "SP", "RIO Elite Trout Spey Shooting Head": "SP",
  "RIO Elite GameChanger Body": "SC SK", "RIO Elite Scandi Body": "SC SK",
  "Hybrid Fly Line": "SP SC SK", "Hybrid Double Hand Shooting Head": "SC SK",
  "Single Hand Scandi WF": "WF SC", "ULS+ WF Multi Tip": "WF SP", "Scandi WF Multi-Tip": "SP SC",
  "Super Spey Triangle Taper": "SP TT", "Long Spey Triangle Taper": "SP TT", "Long Spey Triangle Taper Intermediate": "SP TT", "Multi Tip Spey Triangle Taper": "SP TT",
  "Ambush Triangle Taper": "TT SP", "Ambush Triangle Taper Head": "TT SP", "Ambush Short Triangle Taper": "TT SP", "Ambush Triangle Taper Hover": "TT SP", "Ambush Triangle Taper Intermediate": "TT SP"
};
const HEAD_KINDS = ["Skagit head", "Scandi head", "Single-hand scandi head", "Shooting head"], HEAD = ["Ambush Triangle Taper Head"];
const MULTI = ["RIO Elite MDC VersiTip", "RIO Elite Scandi Body", "RIO Elite GameChanger Body", "RIO Elite Scandi MDC-Kit Short", "RIO Elite Scandi MDC-Kit Long", "RIO Elite Anadromous Advantage", "RIO InTouch Short Head Spey",
  "RIO Elite Integrated Skagit Max Power", "RIO Elite Integrated Skagit Mini Max Power", "Hybrid Fly Line", "Hybrid Double Hand Shooting Head", "ULS+ WF Multi Tip", "ULS+ Multi-Tip Kit", "Scandi WF Multi-Tip",
  "Compact Scandi Body", "Classic Scandi Multi Tip Body", "4D Compact Body", "4D Multi Tip Body", "Multi Tip Spey Triangle Taper"];
/* Dichte: alles, was nicht einfach schwimmt */
const DS = {
  "RIO Elite Sub-Surface CamoLux": "I", "RIO Elite Sub-Surface Hover": "I", "RIO Premier AquaLux": "I", "RIO Premier Fathom": "FS", "RIO Premier CleanSweep": "FS",
  "RIO Premier Midge Tip": "ST", "RIO Premier Midge Tip Hover": "ST", "RIO Premier Midge Tip Long": "ST", "RIO Premier Midge Tip Long Hover": "ST", "RIO Ambassador Series Phil Rowley Lake": "F I ST",
  "RIO Premier StreamerTip": "ST", "RIO Premier 24ft Sink Tip": "ST", "RIO Avid 24ft Sink Tip": "ST", "RIO Mainstream Trout Sink": "I ST FS", "RIO Elite Predator": "F ST", "RIO Elite Predator Deep": "FS",
  "RIO Elite Musky OutBound": "FS", "RIO Elite Warmwater Predator": "F ST", "RIO Premier OutBound Short": "F I ST FS", "RIO Elite Tropical OutBound Short": "F I ST FS", "RIO OutBound Short Shooting Head": "F I FS",
  "RIO Premier OutBound Custom": "FS", "RIO Elite Single-Handed Spey": "F ST", "RIO Elite Flats Pro": "F I ST", "RIO Elite Leviathan": "FS", "RIO Billfish Shooting Head": "FS", "RIO Premier Striper": "F I FS",
  "RIO Mainstream Striper": "I", "RIO Premier Coastal Quickshooter XP": "I", "RIO Ambassador Series Coastal Crabber": "FS", "RIO Ambassador Series Blitz Line": "ST", "RIO Elite Skagit Pickpocket": "ST FS", "RIO Elite GameChanger Body": "ST FS",
  "Frequency Intermediate": "I", "Frequency Sink Tip": "ST", "Frequency Full Sink": "FS", "Sonar Stillwater Hover": "I", "Sonar Stillwater Intermediate": "I", "Sonar Stillwater Clear Camo Intermediate": "I",
  "Sonar Stillwater Emerger Tip": "ST", "Sonar Stillwater Seamless Density": "FS", "Sonar Stillwater Seamless Density Parabolic": "FS", "Sonar Titan Full Intermediate": "I", "Sonar Titan Sink Tip": "ST", "Sonar Titan Sink Tip Mini": "ST",
  "Sonar Titan 3D Triple Density": "FS", "Sonar Sink 25 Cold": "FS", "Sonar Trout Express": "FS", "Sonar Musky Gen 2": "FS", "Sonar Musky Custom Cut": "FS", "Sonar Striper Intermediate": "I", "Sonar Striper I/5/7": "FS",
  "Sonar Saltwater Intermediate": "I", "Sonar Grand Slam Clear Tip": "ST", "Sonar Titan Tropical/Jungle Clear Tip": "ST", "Sonar Tropical/Jungle Custom Tip": "FS", "Sonar Titan GT": "I", "Sonar Titan Pelagic": "FS",
  "Sonar Deep Water Express Shooting Head": "FS", "Wet Cel Full Sink": "I FS", "Wet Cel Sink Tip": "ST", "Wet Cel Full Sink Trolling Line": "FS", "Sinking Shooting Taper": "FS",
  "XO 85 Fly Line": "F FS", "XO Seatrout Fly Line": "I ST FS", "Grand Daddy+ Fly Line": "F I FS", "Seatrout Shooting Head": "I", "Hero 95 Fly Line": "F ST", "Hero Coast 95 Fly Line": "I", "Hero Still 120 Fly Line": "F I FS",
  "Vibe 85+ Fly Line": "F FS", "Attack Fly Line (WF)": "F I FS", "Hybrid Double Hand Shooting Head": "F ST FS",
  "Streamer PRO WF": "F FS", "Coastal Classic WF": "I", "Classic Trout WF": "F I FS", "ULS 3D+": "ST FS", "Classic Scandi Multi Tip Body": "F ST FS", "3D+ Compact": "F ST FS", "3D+": "F ST",
  "Midstream TT Intermediate": "I", "Midstream TT Full Sink 3": "FS", "Triangle Taper Classic Intermediate Mono Clear": "I", "Triangle Taper Sink Tip Sink 4": "ST", "Triangle Taper Sink Tip Intermediate Clear": "ST",
  "Bermuda Triangle Taper Intermediate": "I", "Bermuda Triangle Taper Lost Tip": "ST", "Sea Wulff Triangle Taper Intermediate": "I", "Sea Wulff Triangle Taper Monoclear": "I", "Sea Wulff Triangle Taper Full Sink 4": "FS",
  "Sea Wulff Triangle Taper Striper Fast Sink": "FS", "Ambush Triangle Taper Hover": "I", "Ambush Triangle Taper Intermediate": "I", "Long Spey Triangle Taper Intermediate": "I"
};
/* Versi-/Polyleader: laut Herstellern an schwimmenden Einhandschnüren, Scandi-Köpfen und Spey-Schnüren, nicht an Skagit-Köpfen; Multi-Tip-Körper nehmen Spitzen */
function classify(l) {
  const n = l.name.trim(), ty = TY[n] ? TY[n].split(" ") : KIND_TY[l.kind] || [];
  const head = HEAD_KINDS.includes(l.kind) || HEAD.includes(n), multi = MULTI.includes(n) || l.kind === "Skagit head";
  const ds = (DS[n] || "F").split(" ");
  /* Körper mit Wechselspitze fischt mit sinkender Spitze als Sink Tip */
  if (multi && ds.includes("F") && !ds.includes("ST")) ds.splice(1, 0, "ST");
  const sy = [head ? "H" : "C"]; if (multi) sy.push("M");
  const u = l.uses || [];
  if (!multi && ds.includes("F") && !ty.includes("SK") && !ty.includes("EU") && !ty.includes("L") && !u.every(x => /^(salt-tropical|euro|indicator)$/.test(x))) sy.push("V");
  if (!ty.length) console.warn("ohne Typ:", n);
  return {ty, sy, ds: ["F", "I", "ST", "FS"].filter(d => ds.includes(d))};
}
module.exports = {classify, NAMES: [...new Set([...Object.keys(TY), ...HEAD, ...MULTI, ...Object.keys(DS)])]};
