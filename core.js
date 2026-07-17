export const uid = () => crypto.randomUUID?.() || `${Date.now()}-${Math.random().toString(16).slice(2)}`;
export const localDate = (date = new Date()) => {
  const offset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 10);
};
export const escapeHtml = value => String(value ?? '').replace(/[&<>'"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));

export function parseCsv(text) {
  const rows = [];
  let row = [], cell = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (char === '"' && quoted && text[i + 1] === '"') { cell += '"'; i++; }
    else if (char === '"') quoted = !quoted;
    else if (char === ',' && !quoted) { row.push(cell.trim()); cell = ''; }
    else if ((char === '\n' || char === '\r') && !quoted) {
      if (char === '\r' && text[i + 1] === '\n') i++;
      row.push(cell.trim()); if (row.some(Boolean)) rows.push(row); row = []; cell = '';
    } else cell += char;
  }
  row.push(cell.trim()); if (row.some(Boolean)) rows.push(row);
  if (quoted) throw new Error('CSV has an unclosed quote.');
  if (rows.length < 2) throw new Error('CSV needs a header and at least one exercise.');
  const headers = rows.shift().map(h => h.toLowerCase());
  const required = ['date', 'exercise', 'target_sets', 'target_reps'];
  const missing = required.filter(h => !headers.includes(h));
  if (missing.length) throw new Error(`Missing columns: ${missing.join(', ')}`);
  const errors = [], seen = new Set(), records = [];
  rows.forEach((values, index) => {
    const item = Object.fromEntries(headers.map((h, i) => [h, values[i] || '']));
    const line = index + 2;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(item.date) || Number.isNaN(new Date(`${item.date}T00:00:00`).getTime())) errors.push(`Line ${line}: invalid date.`);
    if (!item.exercise) errors.push(`Line ${line}: exercise is required.`);
    if (!Number.isInteger(Number(item.target_sets)) || Number(item.target_sets) < 1 || Number(item.target_sets) > 20) errors.push(`Line ${line}: target_sets must be 1–20.`);
    if (!/^(\d+)(-\d+)?$|^AMRAP$/i.test(item.target_reps)) errors.push(`Line ${line}: target_reps must look like 8, 8-12, or AMRAP.`);
    if (item.target_weight && (Number.isNaN(Number(item.target_weight)) || Number(item.target_weight) < 0)) errors.push(`Line ${line}: invalid target_weight.`);
    const key = `${item.date}|${item.workout}|${item.exercise}|${item.order}`.toLowerCase();
    if (seen.has(key)) errors.push(`Line ${line}: duplicate exercise row.`); seen.add(key);
    records.push(item);
  });
  if (errors.length) throw new Error(errors.slice(0, 8).join('\n'));
  return records;
}

export function recordsToDays(records) {
  const byDate = new Map();
  for (const r of records) {
    if (!byDate.has(r.date)) byDate.set(r.date, { id: uid(), date: r.date, name: r.workout || 'Workout', exercises: [] });
    const sets = Array.from({length:Number(r.target_sets)}, () => ({ id: uid(), reps: '', weight: r.target_weight || '', rpe: '' }));
    byDate.get(r.date).exercises.push({ id: uid(), name:r.exercise, order:Number(r.order)||999, targetReps:r.target_reps, targetWeight:r.target_weight||'', notes:r.notes||'', done:false, sets });
  }
  return [...byDate.values()].map(d => ({...d, exercises:d.exercises.sort((a,b)=>a.order-b.order)})).sort((a,b)=>a.date.localeCompare(b.date));
}

export const epley = (weight, reps) => reps === 1 ? weight : weight * (1 + reps / 30);
export function calculateStats(days) {
  let workouts=days.length, exercises=0, sets=0, reps=0, volume=0, bestE1rm=0;
  const byExercise = {};
  days.forEach(day => day.exercises.forEach(ex => {
    exercises++; const key=ex.name.toLowerCase(); byExercise[key] ||= {name:ex.name, sessions:0, volume:0, bestWeight:0, bestReps:0, bestE1rm:0}; byExercise[key].sessions++;
    ex.sets.forEach(s => { const r=Number(s.reps)||0,w=Number(s.weight)||0; if(!r)return; sets++;reps+=r;volume+=r*w;byExercise[key].volume+=r*w;byExercise[key].bestWeight=Math.max(byExercise[key].bestWeight,w);byExercise[key].bestReps=Math.max(byExercise[key].bestReps,r); if(w&&r<=15){const one=epley(w,r);bestE1rm=Math.max(bestE1rm,one);byExercise[key].bestE1rm=Math.max(byExercise[key].bestE1rm,one);} });
  }));
  return {workouts,exercises,sets,reps,volume,bestE1rm,byExercise:Object.values(byExercise)};
}

export function exportMarkdown(days, unit, goals=[]) {
  const sorted=[...days].sort((a,b)=>a.date.localeCompare(b.date));
  const stats=calculateStats(sorted);
  const lines=['# LiftLog Training Export','',`- Date range: ${sorted[0]?.date || 'No workouts'} to ${sorted.at(-1)?.date || 'No workouts'}`,`- Weight unit: ${unit}`,'- Only finished workouts and completed exercises are included.','', '## Summary','',`- Workouts: ${stats.workouts}`,`- Completed exercises: ${stats.exercises}`,`- Working sets: ${stats.sets}`,`- Total reps: ${stats.reps}`,`- Loaded volume: ${stats.volume.toFixed(1)} ${unit}`,''];
  if(goals.length){lines.push('## Goals','',...goals.map(g=>`- ${g.exercise}: target ${g.target} ${g.type}${g.date?` by ${g.date}`:''}`),'');}
  sorted.forEach(day=>{lines.push(`## ${day.date} — ${day.name}`,''); if(day.notes)lines.push(`Notes: ${day.notes}`,''); day.exercises.forEach(ex=>{lines.push(`### ${ex.name}`,'',`Prescription: ${ex.sets.length} × ${ex.targetReps}${ex.targetWeight?` @ ${ex.targetWeight} ${unit}`:''}`); if(ex.notes)lines.push(`Exercise notes: ${ex.notes}`); lines.push('','| Set | Reps | Weight | RPE |','|---:|---:|---:|---:|',...ex.sets.filter(s=>Number(s.reps)>0).map((s,i)=>`| ${i+1} | ${s.reps} | ${s.weight || 'bodyweight'} | ${s.rpe || '—'} |`),'');});});
  return lines.join('\n');
}
