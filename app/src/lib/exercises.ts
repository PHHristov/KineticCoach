import type { Exercise } from './types';

/** Built-in exercise library. Ids are stable so shared workouts can reference them. */
export const BUILT_IN_EXERCISES: Exercise[] = [
  { id: 'push-up', name: 'Push-up', category: 'Upper body', defaultMode: 'reps', description: 'Hands under shoulders, body in a straight line, chest to the floor.' },
  { id: 'pike-push-up', name: 'Pike push-up', category: 'Upper body', defaultMode: 'reps', description: 'Hips high, lower the head towards the floor between the hands.' },
  { id: 'dip', name: 'Dip', category: 'Upper body', defaultMode: 'reps', description: 'On parallel bars or a bench, lower until elbows reach 90°.' },
  { id: 'pull-up', name: 'Pull-up', category: 'Upper body', defaultMode: 'reps', description: 'Overhand grip, pull until the chin clears the bar.' },
  { id: 'bench-press', name: 'Bench press', category: 'Upper body', defaultMode: 'reps' },
  { id: 'overhead-press', name: 'Overhead press', category: 'Upper body', defaultMode: 'reps' },
  { id: 'bent-over-row', name: 'Bent-over row', category: 'Upper body', defaultMode: 'reps' },
  { id: 'bicep-curl', name: 'Bicep curl', category: 'Upper body', defaultMode: 'reps' },
  { id: 'hammer-curl', name: 'Hammer curl', category: 'Upper body', defaultMode: 'reps', description: 'Palms facing each other, curl without swinging.' },
  { id: 'incline-dumbbell-press', name: 'Incline dumbbell press', category: 'Upper body', defaultMode: 'reps', description: 'Bench at 30–45°, press the dumbbells up over the upper chest.' },
  { id: 'cable-fly', name: 'Cable fly', category: 'Upper body', defaultMode: 'reps' },
  { id: 'lateral-raise', name: 'Lateral raise', category: 'Upper body', defaultMode: 'reps', description: 'Raise the dumbbells out to the sides to shoulder height, slight bend in the elbows.' },
  { id: 'triceps-pushdown', name: 'Triceps pushdown', category: 'Upper body', defaultMode: 'reps', description: 'Elbows pinned to your sides, push the cable down until the arms are straight.' },
  { id: 'lat-pulldown', name: 'Lat pulldown', category: 'Upper body', defaultMode: 'reps', description: 'Pull the bar to the top of the chest, squeezing the shoulder blades down.' },
  { id: 'seated-cable-row', name: 'Seated cable row', category: 'Upper body', defaultMode: 'reps' },
  { id: 'face-pull', name: 'Face pull', category: 'Upper body', defaultMode: 'reps', description: 'Rope at face height, pull towards your eyes with elbows high.' },

  { id: 'squat', name: 'Squat', category: 'Lower body', defaultMode: 'reps', description: 'Feet shoulder-width apart, hips back and down, knees track the toes.' },
  { id: 'lunge', name: 'Lunge', category: 'Lower body', defaultMode: 'reps', description: 'Step forward, lower the back knee towards the floor, alternate legs.' },
  { id: 'glute-bridge', name: 'Glute bridge', category: 'Lower body', defaultMode: 'reps' },
  { id: 'deadlift', name: 'Deadlift', category: 'Lower body', defaultMode: 'reps' },
  { id: 'calf-raise', name: 'Calf raise', category: 'Lower body', defaultMode: 'reps' },
  { id: 'leg-press', name: 'Leg press', category: 'Lower body', defaultMode: 'reps' },
  { id: 'romanian-deadlift', name: 'Romanian deadlift', category: 'Lower body', defaultMode: 'reps', description: 'Soft knees, push the hips back and lower the bar along the legs until the hamstrings stretch.' },
  { id: 'leg-curl', name: 'Leg curl', category: 'Lower body', defaultMode: 'reps' },
  { id: 'leg-extension', name: 'Leg extension', category: 'Lower body', defaultMode: 'reps' },
  { id: 'wall-sit', name: 'Wall sit', category: 'Lower body', defaultMode: 'time' },
  { id: 'jump-squat', name: 'Jump squat', category: 'Lower body', defaultMode: 'reps' },

  { id: 'plank', name: 'Plank', category: 'Core', defaultMode: 'time', description: 'Forearms on the floor, body straight from head to heels.' },
  { id: 'side-plank', name: 'Side plank', category: 'Core', defaultMode: 'time' },
  { id: 'crunch', name: 'Crunch', category: 'Core', defaultMode: 'reps' },
  { id: 'russian-twist', name: 'Russian twist', category: 'Core', defaultMode: 'reps' },
  { id: 'leg-raise', name: 'Leg raise', category: 'Core', defaultMode: 'reps' },
  { id: 'hollow-hold', name: 'Hollow hold', category: 'Core', defaultMode: 'time' },

  { id: 'burpee', name: 'Burpee', category: 'Full body', defaultMode: 'reps', description: 'Squat, kick back to plank, push-up, jump up.' },
  { id: 'kettlebell-swing', name: 'Kettlebell swing', category: 'Full body', defaultMode: 'reps' },
  { id: 'thruster', name: 'Thruster', category: 'Full body', defaultMode: 'reps' },
  { id: 'bear-crawl', name: 'Bear crawl', category: 'Full body', defaultMode: 'time' },

  { id: 'jumping-jack', name: 'Jumping jacks', category: 'Cardio', defaultMode: 'time' },
  { id: 'mountain-climber', name: 'Mountain climbers', category: 'Cardio', defaultMode: 'time' },
  { id: 'high-knees', name: 'High knees', category: 'Cardio', defaultMode: 'time' },
  { id: 'jump-rope', name: 'Jump rope', category: 'Cardio', defaultMode: 'time' },

  { id: 'cat-cow', name: 'Cat-cow', category: 'Mobility', defaultMode: 'time', description: 'On hands and knees, breathe in to dip the belly and lift the chest, breathe out to round the back up to the ceiling.' },
  { id: 'hip-flexor-stretch', name: 'Hip flexor stretch', category: 'Mobility', defaultMode: 'time' },
  { id: 'worlds-greatest-stretch', name: "World's greatest stretch", category: 'Mobility', defaultMode: 'reps' },
  // Classical mat Pilates (and a few common studio additions).
  { id: 'pilates-hundred', name: "The Hundred", category: 'Pilates', defaultMode: 'time', description: "Lie on your back with legs in tabletop (or long at 45°) and head and shoulders curled up. Pump straight arms up and down beside your hips: breathe in for 5 pumps, out for 5. Keep the lower back on the mat." },
  { id: 'roll-up', name: "Roll-up", category: 'Pilates', defaultMode: 'reps', description: "Lie long with arms overhead. Curl up one vertebra at a time and reach over your legs, then roll back down slowly. Bend your knees to make it easier." },
  { id: 'single-leg-circle', name: "Single leg circles", category: 'Pilates', defaultMode: 'reps', description: "On your back, one leg to the ceiling, the other long on the mat. Draw circles with the raised leg while the hips stay still. Half the reps each direction, then switch legs." },
  { id: 'rolling-like-a-ball', name: "Rolling like a ball", category: 'Pilates', defaultMode: 'reps', description: "Balance just behind your sit bones, knees hugged in, chin tucked. Roll back to your shoulder blades and back up to balance without the feet touching down." },
  { id: 'single-leg-stretch', name: "Single leg stretch", category: 'Pilates', defaultMode: 'reps', description: "Head and shoulders up. Pull one knee to your chest while the other leg reaches long at 45°, then switch. One rep is both sides." },
  { id: 'double-leg-stretch', name: "Double leg stretch", category: 'Pilates', defaultMode: 'reps', description: "Curl up hugging both knees. Breathe in as arms reach overhead and legs extend, breathe out as you circle the arms round and pull the knees back in." },
  { id: 'pilates-scissors', name: "Scissors", category: 'Pilates', defaultMode: 'reps', description: "Head and shoulders up, both legs straight. Pull one leg towards you with a double pulse while the other hovers low, then switch. One rep is both sides." },
  { id: 'criss-cross', name: "Criss-cross", category: 'Pilates', defaultMode: 'reps', description: "Hands behind your head, curl up. Turn your ribs towards the opposite knee as the other leg extends, then switch. Rotate from the waist, not the elbows." },
  { id: 'spine-stretch-forward', name: "Spine stretch forward", category: 'Pilates', defaultMode: 'reps', description: "Sit tall, legs a little wider than your hips, feet flexed. Breathe out and round forward one vertebra at a time, reaching between your legs, then stack back up." },
  { id: 'open-leg-rocker', name: "Open leg rocker", category: 'Pilates', defaultMode: 'reps', description: "Balance with your legs in a V, holding your ankles or calves. Roll back to your shoulder blades and return to balance, keeping the V. Intermediate." },
  { id: 'pilates-saw', name: "Saw", category: 'Pilates', defaultMode: 'reps', description: "Sit tall, legs wide, arms out to the sides. Twist, then reach the opposite hand past your little toe as if sawing it off. Come back to centre and switch sides." },
  { id: 'pilates-swan', name: "Swan", category: 'Pilates', defaultMode: 'reps', description: "Lie face down, hands under your shoulders. Lengthen through the top of your head and lift the chest into a gentle backbend, using your back more than your arms. Lower with control." },
  { id: 'single-leg-kick', name: "Single leg kick", category: 'Pilates', defaultMode: 'reps', description: "Lie face down propped on your forearms, belly lifted. Kick one heel towards your glute with a double pulse, then switch legs." },
  { id: 'pilates-swimming', name: "Swimming", category: 'Pilates', defaultMode: 'time', description: "Face down with arms and legs long. Lift them just off the mat and flutter opposite arm and leg, breathing in for 5 counts and out for 5. Keep the neck long." },
  { id: 'side-kick', name: "Side-lying leg lift", category: 'Pilates', defaultMode: 'reps', description: "Lie on your side, legs slightly in front of your hips. Lift the top leg to hip height and lower with control, keeping the waist lifted off the mat. Do both sides." },
  { id: 'pilates-teaser', name: "Teaser", category: 'Pilates', defaultMode: 'reps', description: "From lying, roll up into a V-balance with legs at 45° and arms reaching alongside them, then roll back down with control. Bend the knees to make it easier. Advanced." },
  { id: 'pelvic-curl', name: "Pelvic curl", category: 'Pilates', defaultMode: 'reps', description: "On your back, knees bent, feet hip-width apart. Tilt the pelvis and peel your spine up one vertebra at a time into a bridge, then roll down slowly from the top of the spine to the tailbone." },
  { id: 'leg-pull-front', name: "Leg pull front", category: 'Pilates', defaultMode: 'reps', description: "In a high plank, lift one straight leg from the hip, point and flex the foot, and lower. Alternate legs, keeping the hips level and the shoulders over the wrists." },
  { id: 'pilates-seal', name: "Seal", category: 'Pilates', defaultMode: 'reps', description: "Balance with the soles of your feet together, hands threaded inside to hold the ankles. Clap your feet three times, roll back to the shoulders, roll up and clap again." },
  { id: 'spine-twist', name: "Spine twist", category: 'Pilates', defaultMode: 'reps', description: "Sit tall, legs long and together, arms out to the sides. Breathe out and twist from the waist with a double pulse, return to centre, then switch. The hips stay square." },
  { id: 'clam', name: "Clam", category: 'Pilates', defaultMode: 'reps', description: "Lie on your side with knees bent and feet together. Open the top knee like a clam without rolling the hips back, then lower slowly. Do both sides." },
  { id: 'mermaid', name: "Mermaid", category: 'Pilates', defaultMode: 'time', description: "Sit with your legs folded to one side. Reach one arm up and over into a long side bend and breathe into your ribs, then switch sides halfway." },
  { id: 'toe-taps', name: "Toe taps", category: 'Pilates', defaultMode: 'reps', description: "On your back, legs in tabletop and lower back gently pressed down. Lower one foot to tap the mat and bring it back, then alternate." },
  { id: 'bird-dog', name: "Bird dog", category: 'Pilates', defaultMode: 'reps', description: "On hands and knees, reach one arm and the opposite leg long without tipping the hips, then return and switch. One rep is both sides." },
  // Yoga. Poses are held for time; one-sided poses are done one side per set.
  { id: 'mountain-pose', name: 'Mountain pose', category: 'Yoga', defaultMode: 'time', description: "Tadasana. Stand tall with feet hip-width apart and weight spread evenly. Breathe in as the arms sweep overhead, breathe out as they lower, staying long through the spine." },
  { id: 'forward-fold', name: 'Standing forward fold', category: 'Yoga', defaultMode: 'time', description: "Uttanasana. Hinge at the hips and fold over your legs, letting the head hang. Bend the knees as much as you need to keep the back comfortable." },
  { id: 'half-lift', name: 'Half lift', category: 'Yoga', defaultMode: 'time', description: "Ardha Uttanasana. From a forward fold, slide the hands up your shins and lift the chest until the back is long and flat, looking at the floor ahead of you." },
  { id: 'downward-dog', name: 'Downward dog', category: 'Yoga', defaultMode: 'time', description: "Adho Mukha Svanasana. From hands and knees, lift the hips up and back into an upside-down V. Press the floor away and lengthen the spine; the knees can stay bent." },
  { id: 'cobra-pose', name: 'Cobra', category: 'Yoga', defaultMode: 'time', description: "Bhujangasana. Lie face down with hands under the shoulders. Press the tops of the feet down and lift the chest, elbows bent and close, shoulders away from the ears." },
  { id: 'childs-pose', name: "Child's pose", category: 'Yoga', defaultMode: 'time', description: "Balasana. Kneel, sit back on your heels and fold forward with arms long and forehead on the mat. Breathe into your back. Come here any time you need a rest." },
  { id: 'low-lunge', name: 'Low lunge', category: 'Yoga', defaultMode: 'time', description: "Anjaneyasana. Step one foot forward, lower the back knee to the mat and sink the hips. Lift the chest and arms. One side per set." },
  { id: 'warrior-1', name: 'Warrior I', category: 'Yoga', defaultMode: 'time', description: "Virabhadrasana I. A long stance with the front knee bent over the ankle and the back leg straight, heel down. Hips face forward, arms reach up. One side per set." },
  { id: 'warrior-2', name: 'Warrior II', category: 'Yoga', defaultMode: 'time', description: "Virabhadrasana II. A wide stance, front knee bent over the ankle, hips open to the side. Reach the arms out at shoulder height and look over the front hand. One side per set." },
  { id: 'warrior-3', name: 'Warrior III', category: 'Yoga', defaultMode: 'time', description: "Virabhadrasana III. Balance on one leg and tip forward until the body and back leg are level with the floor, arms reaching ahead. Hold a wall if you need it. One side per set." },
  { id: 'triangle-pose', name: 'Triangle', category: 'Yoga', defaultMode: 'time', description: "Trikonasana. Wide stance, both legs straight. Reach over the front leg, rest the hand on the shin and open the other arm to the ceiling. One side per set." },
  { id: 'side-angle', name: 'Extended side angle', category: 'Yoga', defaultMode: 'time', description: "Utthita Parsvakonasana. From Warrior II, rest the front forearm on the thigh and reach the top arm over the ear in one long line from the back foot. One side per set." },
  { id: 'chair-pose', name: 'Chair pose', category: 'Yoga', defaultMode: 'time', description: "Utkatasana. Feet together or hip-width, sit back as if into a chair with weight in the heels, and reach the arms up beside your ears." },
  { id: 'tree-pose', name: 'Tree pose', category: 'Yoga', defaultMode: 'time', description: "Vrksasana. Balance on one leg with the other foot on the inner calf or thigh, never on the knee. Look at one still point and grow the arms up. One side per set." },
  { id: 'garland-pose', name: 'Garland pose', category: 'Yoga', defaultMode: 'time', description: "Malasana. Squat deep with feet a little wider than the hips and toes turned out. Palms together, elbows gently pressing the knees apart. Put a rolled towel under the heels if they lift." },
  { id: 'bridge-pose', name: 'Bridge pose', category: 'Yoga', defaultMode: 'time', description: "Setu Bandhasana. On your back, knees bent, feet under the knees. Press through the feet to lift the hips, arms long on the mat, and breathe into the chest." },
  { id: 'boat-pose', name: 'Boat pose', category: 'Yoga', defaultMode: 'time', description: "Navasana. Balance on your sit bones, lean back with a long spine and lift the legs into a V, arms reaching forward. Bend the knees to make it easier." },
  { id: 'locust-pose', name: 'Locust pose', category: 'Yoga', defaultMode: 'time', description: "Salabhasana. Lie face down with arms alongside you. Lift the chest, arms and legs together, reaching back through the toes with a long neck." },
  { id: 'camel-pose', name: 'Camel pose', category: 'Yoga', defaultMode: 'time', description: "Ustrasana. Kneel with hips over the knees, lift the chest and lean back to hold the heels. Keep the hands on the lower back if the heels are too far." },
  { id: 'crow-pose', name: 'Crow pose', category: 'Yoga', defaultMode: 'time', description: "Bakasana. Squat, plant the hands and set the knees high on the upper arms. Look ahead, shift the weight into the hands and float the feet. Put a cushion in front of you while learning." },
  { id: 'seated-forward-fold', name: 'Seated forward fold', category: 'Yoga', defaultMode: 'time', description: "Paschimottanasana. Sit with legs long, lengthen the spine as you breathe in and fold from the hips as you breathe out. Bend the knees if the back rounds a lot." },
  { id: 'seated-twist', name: 'Seated twist', category: 'Yoga', defaultMode: 'time', description: "Sit cross-legged and tall. Bring one hand to the opposite knee and the other hand behind you, then turn from the waist, growing taller with each breath in. One side per set." },
  { id: 'butterfly-pose', name: 'Butterfly pose', category: 'Yoga', defaultMode: 'time', description: "Baddha Konasana. Sit with the soles of the feet together and knees falling open. Hold the feet, sit tall, then fold forward gently without pushing the knees." },
  { id: 'pigeon-pose', name: 'Pigeon pose', category: 'Yoga', defaultMode: 'time', description: "Eka Pada Rajakapotasana. Bring one shin across the front of the mat and stretch the other leg straight back. Keep the hips level and fold over the front leg. Skip it if the knee hurts. One side per set." },
  { id: 'supine-twist', name: 'Supine twist', category: 'Yoga', defaultMode: 'time', description: "Lie on your back with arms out to the sides. Let bent knees fall to one side while both shoulders stay heavy on the mat. One side per set." },
  { id: 'happy-baby', name: 'Happy baby', category: 'Yoga', defaultMode: 'time', description: "Ananda Balasana. On your back, hold the outside of your feet and draw the knees towards your armpits, soles facing the ceiling. Keep the tailbone down." },
  { id: 'savasana', name: 'Savasana', category: 'Yoga', defaultMode: 'time', description: "Corpse pose. Lie on your back, legs apart, arms by your sides with palms up. Close your eyes, let the whole body go heavy and breathe naturally." },
  { id: 'sun-salutation', name: 'Sun salutation', category: 'Yoga', defaultMode: 'reps', description: "Surya Namaskar. One breath per move: reach up, fold, half lift, step back to plank, lower to cobra, downward dog, step forward, fold and stand. One rep is a full round." },
];

/** Cardio exercises offered for active rest (a burst of cardio instead of resting between sets). */
export const ACTIVE_REST_EXERCISES: Exercise[] = ['jump-rope', 'jumping-jack', 'high-knees', 'mountain-climber', 'burpee'].map(
  (id) => BUILT_IN_EXERCISES.find((e) => e.id === id)!,
);

/** Done with body weight; extra weight is optional and hidden until asked for. */
const BODYWEIGHT_IDS = new Set([
  'push-up', 'pike-push-up', 'dip', 'pull-up', 'glute-bridge', 'wall-sit', 'jump-squat',
  'plank', 'side-plank', 'crunch', 'leg-raise', 'hollow-hold', 'burpee', 'bear-crawl',
]);

export function isBodyweight(exerciseId: string): boolean {
  if (BODYWEIGHT_IDS.has(exerciseId)) return true;
  const category = BUILT_IN_EXERCISES.find((e) => e.id === exerciseId)?.category;
  return category === 'Pilates' || category === 'Yoga' || category === 'Mobility' || category === 'Cardio';
}
