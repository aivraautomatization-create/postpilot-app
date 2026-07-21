/**
 * Seeds the demo class: subjects, the baseline assessment bank, a teacher,
 * a cohort of students, a semester of lesson/attempt history, and one fully
 * scored cognitive profile (Daniel) for the demo. See ARCHITECTURE.md §7.
 *
 * Run with:  npx tsx scripts/seed.ts   (needs .env.local)
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createClient } from "@supabase/supabase-js";
import * as dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

const db = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { persistSession: false } }
);

const SUBJECTS = ["Math", "Physics", "Chemistry", "Language", "Programming"];
const STUDENTS = [
  { name: "Daniel Rivera", email: "daniel@demo.school" },
  { name: "Amara Okafor", email: "amara@demo.school" },
  { name: "Leo Zhang", email: "leo@demo.school" },
  { name: "Sofia Marino", email: "sofia@demo.school" },
  { name: "Noah Bennett", email: "noah@demo.school" },
  { name: "Priya Nair", email: "priya@demo.school" },
];
const PASSWORD = "gradeai-demo";

async function upsertUser(email: string, full_name: string, role: string) {
  const { data, error } = await db.auth.admin.createUser({
    email,
    password: PASSWORD,
    email_confirm: true,
    user_metadata: { full_name },
  });
  let id = data?.user?.id;
  if (error && !id) {
    // Already exists — look it up.
    const { data: list } = await db.auth.admin.listUsers();
    id = list.users.find((u) => u.email === email)?.id;
  }
  if (!id) throw new Error(`Could not create/find user ${email}: ${error?.message}`);
  await db.from("profiles").upsert({ id, role, full_name });
  return id;
}

async function main() {
  console.log("Seeding subjects…");
  await db.from("subjects").upsert(
    SUBJECTS.map((name) => ({ name })),
    { onConflict: "name" }
  );
  const { data: subjectRows } = await db.from("subjects").select("id,name");
  const subjectId = Object.fromEntries(
    (subjectRows ?? []).map((s) => [s.name, s.id])
  );

  console.log("Seeding assessment bank…");
  const bank = JSON.parse(
    readFileSync(join(process.cwd(), "supabase/seed/assessment-baseline-v1.json"), "utf8")
  );
  await db.from("assessments").upsert(
    { slug: bank.slug, title: bank.title, version: bank.version, config: bank },
    { onConflict: "slug" }
  );

  console.log("Seeding teacher + students…");
  const teacherId = await upsertUser("teacher@demo.school", "Ms. Carter", "teacher");
  const studentIds: Record<string, string> = {};
  for (const s of STUDENTS)
    studentIds[s.name] = await upsertUser(s.email, s.name, "student");

  console.log("Seeding lessons…");
  const lessonTitles: Record<string, string[]> = {
    Math: ["Fractions & Ratios", "Linear Equations", "Intro to Derivatives"],
    Physics: ["Newton's Laws", "Energy & Work"],
    Programming: ["Variables & Types", "Loops", "Functions"],
  };
  const lessonIds: string[] = [];
  for (const [subject, titles] of Object.entries(lessonTitles)) {
    for (let i = 0; i < titles.length; i++) {
      const { data } = await db
        .from("lessons")
        .insert({
          subject_id: subjectId[subject],
          teacher_id: teacherId,
          title: titles[i],
          status: "ready",
          position: i,
          summary: `A seeded ${subject} lesson: ${titles[i]}.`,
          key_concepts: [titles[i].toLowerCase()],
          slides: [
            { title: titles[i], bullets: ["Seeded slide for the demo class"], speaker_notes: "" },
          ],
          quiz: { questions: [] },
        })
        .select("id")
        .single();
      if (data) lessonIds.push(data.id);
    }
  }

  console.log("Seeding a semester of attempts + mastery…");
  // Realistic spread: Daniel strong in Math, weak in Programming, etc.
  const profileSkill: Record<string, Record<string, number>> = {
    "Daniel Rivera": { Math: 92, Physics: 67, Programming: 40, Language: 80 },
    "Amara Okafor": { Math: 74, Physics: 88, Programming: 91, Language: 85 },
    "Leo Zhang": { Math: 61, Physics: 55, Programming: 70, Language: 48 },
    "Sofia Marino": { Math: 83, Physics: 79, Programming: 66, Language: 90 },
    "Noah Bennett": { Math: 45, Physics: 52, Programming: 58, Language: 63 },
    "Priya Nair": { Math: 88, Physics: 84, Programming: 77, Language: 82 },
  };
  for (const [name, id] of Object.entries(studentIds)) {
    for (const lessonId of lessonIds) {
      const base = 55 + Math.round((hash(name + lessonId) % 40)); // 55-95 deterministic
      const score = clamp(base);
      await db.from("quiz_attempts").insert({
        lesson_id: lessonId,
        student_id: id,
        answers: [],
        score,
        time_spent_s: 300 + (hash(lessonId) % 600),
      });
    }
    // Concept mastery from the skill map
    for (const [subject, mastery] of Object.entries(profileSkill[name] ?? {})) {
      await db.from("concept_mastery").upsert({
        student_id: id,
        concept: subject.toLowerCase(),
        subject_id: subjectId[subject] ?? null,
        mastery,
        attempts: 3,
      });
    }
  }

  console.log("Seeding Daniel's cognitive profile (demo hero)…");
  await db.from("cognitive_profiles").upsert(
    {
      student_id: studentIds["Daniel Rivera"],
      version: 1,
      dimensions: {
        retention: 42,
        attention: 71,
        processing_speed: 64,
        comprehension: 55,
        numeracy: 88,
        critical_thinking: 73,
        ethical_reasoning: 78,
        metacognition_self_report: 50,
        ai_literacy: 60,
      },
      subject_baselines: { math: 88, science: 67, language: 80 },
      calibration: 61,
      calibration_bias: 18, // overconfident — drives the self-test rule
    },
    { onConflict: "student_id,version" }
  );

  console.log("\n✅ Seed complete.");
  console.log(`   Teacher:  teacher@demo.school / ${PASSWORD}`);
  console.log(`   Student:  daniel@demo.school  / ${PASSWORD}`);
}

function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}
const clamp = (n: number) => Math.max(0, Math.min(100, n));

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
