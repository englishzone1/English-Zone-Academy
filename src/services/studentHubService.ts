import { withLocalCache, HOURS } from '../utils/localCache';
import { arrayRemove, arrayUnion, collection, deleteDoc, deleteField, doc, getDoc, getDocs, limit, orderBy, query, setDoc, updateDoc, where } from 'firebase/firestore';
import { db } from './firebase';

/* ------------------------------------------------------------------ */
/*  خدمات لوحة الطالب: الواجبات والحضور، روابط المنهج، المكتبة،        */
/*  الآراء، الرسائل، ومجتمع English Zone                               */
/* ------------------------------------------------------------------ */

const newId = (prefix: string) =>
  `${prefix}-${Date.now().toString(36).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`;

const clean = <T extends object>(obj: T): T => JSON.parse(JSON.stringify(obj));

/* ------------------------------ Homework & attendance ------------------------------ */

export interface AttendanceRecord {
  id: string;
  studentId: string;
  date: string; // YYYY-MM-DD
  present: boolean;
  note?: string;
}

/* ------------------------------ Course materials ------------------------------ */

export type MaterialType = 'book' | 'audio' | 'video' | 'other';

export interface MaterialLink {
  label: string;
  url: string;
  type: MaterialType;
}

export interface CourseMaterials {
  id: string; // = courseId
  courseId: string;
  courseTitleAr: string;
  courseTitleEn: string;
  level: string;
  links: MaterialLink[];
  updatedAt: string;
}

/* ------------------------------ Messages ------------------------------ */

export interface StudentMessage {
  id: string;
  name: string;
  email: string;
  subject?: string;
  message: string;
  status: 'new' | 'read' | 'replied';
  submittedAt: string;
  studentId?: string;
  reply?: string;
  repliedAt?: string;
  repliedBy?: 'teacher' | 'academy';
  teacherId?: string;
  // تسجيل صوتي مقسّم إلى أجزاء في message_audio
  audioParts?: number;
  audioSeconds?: number;
  replyAudioParts?: number;
  replyAudioSeconds?: number;
  // بلاغ من الطالبة أو المعلمة؛ الأكاديمية فقط تحذف
  reported?: boolean;
  reportReason?: string;
  reportedBy?: 'student' | 'teacher';
  reportedAt?: string;
  // المحادثة: من أرسل الرسالة (القديمة بلا from = من الطالبة)
  from?: 'student' | 'teacher' | 'academy';
  image?: string;
  audioDeleted?: boolean;
  seenByAcademy?: boolean;
}

/* ---------- Voice messages: أجزاء base64 في message_audio ---------- */
const AUDIO_PART_BYTES = 600000; // ~800 ألف حرف بعد base64 (حد المستند 1 ميغا)
const MAX_AUDIO_PARTS = 6;

const blobToBase64 = (blob: Blob): Promise<string> =>
  new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(',')[1] || '');
    r.onerror = () => reject(r.error);
    r.readAsDataURL(blob);
  });

const audioDocId = (messageId: string, kind: 'msg' | 'reply', i: number) => `${messageId}_${kind === 'msg' ? 'm' : 'r'}${i}`;

const saveMessageAudio = async (
  messageId: string,
  kind: 'msg' | 'reply',
  audio: { blob: Blob; mime: string },
  owner: { studentId: string; teacherId?: string }
): Promise<number> => {
  const parts: Blob[] = [];
  for (let i = 0; i < audio.blob.size; i += AUDIO_PART_BYTES) parts.push(audio.blob.slice(i, i + AUDIO_PART_BYTES));
  if (parts.length > MAX_AUDIO_PARTS) throw new Error('audio-too-long');
  for (let i = 0; i < parts.length; i++) {
    await setDoc(doc(db, 'message_audio', audioDocId(messageId, kind, i)), {
      messageId,
      kind,
      part: i,
      parts: parts.length,
      mime: audio.mime.slice(0, 40),
      data: await blobToBase64(parts[i]),
      studentId: owner.studentId,
      ...(owner.teacherId ? { teacherId: owner.teacherId } : {}),
      createdAt: new Date().toISOString()
    });
  }
  return parts.length;
};

export const loadMessageAudio = async (messageId: string, kind: 'msg' | 'reply', parts: number): Promise<Blob> => {
  const bufs: Uint8Array[] = [];
  let mime = 'audio/webm';
  for (let i = 0; i < parts; i++) {
    const snap = await getDoc(doc(db, 'message_audio', audioDocId(messageId, kind, i)));
    if (!snap.exists()) throw new Error('missing-part');
    const d = snap.data() as any;
    mime = d.mime || mime;
    const bin = atob(d.data || '');
    const arr = new Uint8Array(bin.length);
    for (let j = 0; j < bin.length; j++) arr[j] = bin.charCodeAt(j);
    bufs.push(arr);
  }
  return new Blob(bufs, { type: mime });
};

// رسالة في المحادثة من المعلمة أو الأكاديمية أو الطالبة
export const sendChatMessage = async (p: {
  from: 'student' | 'teacher' | 'academy';
  studentId: string;
  teacherId?: string;
  name: string;
  email: string;
  text: string;
  audio?: { blob: Blob; mime: string; seconds: number } | null;
  // صورة مضغوطة (data URL) داخل الرسالة نفسها
  image?: string | null;
}): Promise<StudentMessage> => {
  const id = newId('MSG');
  const audioParts = p.audio ? await saveMessageAudio(id, 'msg', p.audio, { studentId: p.studentId, teacherId: p.teacherId }) : 0;
  const data: any = {
    id,
    name: (p.name.trim() || (p.from === 'academy' ? 'English Zone' : '—')).slice(0, 100),
    email: (p.email.trim() || '—').slice(0, 150),
    subject: '',
    message: (p.text.trim() || (p.image ? '🖼️ صورة' : '🎙️ رسالة صوتية')).slice(0, 3000),
    status: 'new',
    submittedAt: new Date().toISOString(),
    studentId: p.studentId,
    from: p.from,
    ...(p.image ? { image: p.image } : {}),
    ...(p.teacherId ? { teacherId: p.teacherId } : {}),
    ...(audioParts ? { audioParts, audioSeconds: Math.min(3600, Math.max(1, p.audio!.seconds)) } : {})
  };
  await setDoc(doc(db, 'contact_messages', id), data);
  return data as StudentMessage;
};

// الأكاديمية فقط: حذف التسجيل الصوتي وحده مع بقاء الرسالة والمحادثة
export const deleteMessageAudioOnly = async (m: { id: string; audioParts?: number; replyAudioParts?: number }, which: 'msg' | 'reply') => {
  const n = which === 'msg' ? m.audioParts || 0 : m.replyAudioParts || 0;
  for (let i = 0; i < n; i++) await deleteDoc(doc(db, 'message_audio', audioDocId(m.id, which, i))).catch(() => undefined);
  await updateDoc(
    doc(db, 'contact_messages', m.id),
    which === 'msg' ? { audioParts: deleteField(), audioSeconds: deleteField(), audioDeleted: true } : { replyAudioParts: deleteField(), replyAudioSeconds: deleteField(), audioDeleted: true }
  );
};

// الأكاديمية فقط: حذف الرد القديم وحده
export const deleteLegacyReply = async (m: { id: string; replyAudioParts?: number }) => {
  for (let i = 0; i < (m.replyAudioParts || 0); i++) await deleteDoc(doc(db, 'message_audio', audioDocId(m.id, 'reply', i))).catch(() => undefined);
  await updateDoc(doc(db, 'contact_messages', m.id), {
    reply: deleteField(),
    repliedAt: deleteField(),
    repliedBy: deleteField(),
    replyAudioParts: deleteField(),
    replyAudioSeconds: deleteField(),
    status: 'read'
  });
};

// الإدارة فقط: تعديل اسم/رقم/أفاتار عضوة، وتحديث صورتها واسمها في منشوراتها
export const adminUpdateMemberProfile = async (uid: string, updates: { fullName?: string; phone?: string; avatarConfig?: any }) => {
  const clean: any = { updatedAt: new Date().toISOString() };
  if (updates.fullName !== undefined) clean.fullName = updates.fullName;
  if (updates.phone !== undefined) clean.phone = updates.phone;
  if (updates.avatarConfig !== undefined) clean.avatarConfig = updates.avatarConfig;
  await updateDoc(doc(db, 'users', uid), clean);
  const posts = await getDocs(query(collection(db, 'community_posts'), where('authorId', '==', uid)));
  for (const p of posts.docs) {
    const patch: any = {};
    if (updates.avatarConfig !== undefined) patch.authorAvatar = updates.avatarConfig;
    if (updates.fullName) patch.authorName = updates.fullName;
    if (Object.keys(patch).length) await updateDoc(p.ref, patch).catch(() => undefined);
  }
  // لوحة المجموعة
  const gm = await getDoc(doc(db, 'group_members', uid)).catch(() => null);
  if (gm && gm.exists()) {
    const patch: any = {};
    if (updates.avatarConfig !== undefined) patch.avatar = updates.avatarConfig;
    if (updates.fullName) patch.fullName = updates.fullName;
    await updateDoc(gm.ref, patch).catch(() => undefined);
  }
};

export const getMemberPosts = async (uid: string): Promise<CommunityPost[]> => {
  const snap = await getDocs(query(collection(db, 'community_posts'), where('authorId', '==', uid)));
  return snap.docs
    .map((d) => ({ likes: [], ...(d.data() as any), id: d.id } as CommunityPost))
    .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
};

// حذف صورة/صوت من منشور مع بقاء النص
export const adminStripPostMedia = async (postId: string, field: 'imageDataUrl' | 'audioDataUrl' | 'videoUrl') => {
  await updateDoc(doc(db, 'community_posts', postId), { [field]: deleteField() });
};

export const markSeenByAcademy = async (ids: string[]) => {
  for (const id of ids) await updateDoc(doc(db, 'contact_messages', id), { seenByAcademy: true }).catch(() => undefined);
};

export const markMessagesRead = async (ids: string[]) => {
  for (const id of ids) await updateDoc(doc(db, 'contact_messages', id), { status: 'read' }).catch(() => undefined);
};

// الأكاديمية تحذف الرسالة مع تسجيلاتها
export const deleteMessageWithAudio = async (m: { id: string; audioParts?: number; replyAudioParts?: number }) => {
  for (let i = 0; i < (m.audioParts || 0); i++) await deleteDoc(doc(db, 'message_audio', audioDocId(m.id, 'msg', i))).catch(() => undefined);
  for (let i = 0; i < (m.replyAudioParts || 0); i++) await deleteDoc(doc(db, 'message_audio', audioDocId(m.id, 'reply', i))).catch(() => undefined);
  await deleteDoc(doc(db, 'contact_messages', m.id));
};

/* ------------------------------ Interactive homework results ------------------------------ */

export interface HomeworkResult {
  id: string;
  studentId: string;
  studentName: string;
  groupId?: string;
  teacherId?: string;
  kind: 'lesson' | 'test' | 'exam';
  itemId: string;
  title: string;
  score: number;
  total: number;
  percent: number;
  createdAt: string;
  starsGiven?: number;
  // ملخص لكل جزء ونقاط القوة والضعف
  sections?: { name: string; ok: number; n: number }[];
  strengths?: string[];
  weaknesses?: string[];
  hasAnswers?: boolean;
  audioCount?: number;
  audioDeleted?: boolean;
  // درجة المحادثة التي تضعها المعلمة بعد سماع التسجيلات
  speakingScore?: number;
  speakingMax?: number;
  // الدرجة قبل إضافة درجة المحادثة (تُحسب عند القراءة فقط، ولا تُحفظ)
  autoScore?: number;
  autoTotal?: number;
  // تصحيح يدوي من الإدارة أو المعلمة: الدرجة الأصلية التي أعطاها الموقع تبقى محفوظة
  manual?: boolean;
  origScore?: number;
  // راجع الإشراف (الإدارة أو المعلمة) الأسئلة: تظهر للطالبة «تمت المراجعة من قبل الإشراف»
  reviewed?: boolean;
  // حل غير مكتمل: يُحدَّث كلما تقدّمت الطالبة، ويُحذف عند إكمال الدرس
  partial?: boolean;
  done?: number;
}

export interface HomeworkAnswer {
  s: string; // الجزء
  e: string; // التمرين
  q: string; // السؤال
  a: string; // إجابة الطالب
  c: string; // الإجابة الصحيحة
  g: number; // الدرجة
  m: number; // من
  n?: string; // ملاحظة التصحيح
  og?: number; // درجة الموقع الأصلية إذا عدّلتها المعلمة
}

export interface HomeworkAudio {
  idx: number;
  task: string;
  data: string;
}

/* ------------------------------ Community ------------------------------ */

export interface CommunityPost {
  id: string;
  authorId: string;
  authorName: string;
  authorRole: 'student' | 'admin' | 'teacher';
  text: string;
  imageDataUrl?: string;
  audioDataUrl?: string;
  videoUrl?: string;
  authorAvatar?: any;
  likes: string[];
  createdAt: string;
}

export interface CommunityComment {
  id: string;
  authorId: string;
  authorName: string;
  authorRole: 'student' | 'admin' | 'teacher';
  authorAvatar?: any;
  text: string;
  createdAt: string;
}

// حد حجم الصورة أو التسجيل الصوتي داخل المنشور (Firestore يقبل حتى 1 ميغابايت للوثيقة)
export const MAX_MEDIA_CHARS = 700_000;

// الدرجة النهائية تشمل درجة المحادثة التي تضعها المعلمة بعد سماع التسجيلات:
// مثلًا اختبار 40/50 + محادثة 8/10 = 48/60. الدرجة الأصلية تبقى محفوظة في autoScore وautoTotal
// الاختبار التراكمي (PT1، PT2): الكتابة في الكتاب من 10، وكانت في الموقع من 5 قبل 6 ديسمبر 2026.
// النتائج القديمة تُصحَّح عند القراءة: درجة الكتابة تتضاعف (مثلًا 4/5 تصبح 8/10) والمجموع يزيد 5
// نتائج قديمة قبل 6 ديسمبر 2026 تُصحَّح عند القراءة لتطابق توزيع درجات الكتاب:
// الكتابة في الاختبارين المرحليين والنهائي من 10 (كانت من 5)، ونطق الاختبار النهائي من 20 (كان من 15)
export const fixOldWriting = (r: HomeworkResult): HomeworkResult => {
  if (!['PT1', 'PT2', 'END'].includes(String(r.itemId)) || !Array.isArray(r.sections)) return r;
  let add = 0;
  let addTotal = 0;
  const sections = r.sections.map((x) => {
    const nm = String(x.name || '').trim();
    if (/^writing$/i.test(nm) && Number(x.n) === 5) {
      const ok = Number(x.ok) || 0;
      add += ok;
      addTotal += 5;
      return { ...x, ok: ok * 2, n: 10 };
    }
    if (String(r.itemId) === 'END' && /^pronunciation$/i.test(nm) && Number(x.n) === 15) {
      const ok = Number(x.ok) || 0;
      const nok = Math.round(((ok * 20) / 15) * 100) / 100;
      add += nok - ok;
      addTotal += 5;
      return { ...x, ok: nok, n: 20 };
    }
    return x;
  });
  if (!addTotal) return r;
  const score = Math.round((Number(r.score) + add) * 100) / 100;
  const total = Number(r.total) + addTotal;
  return { ...r, score, total, percent: total ? Math.round((score / total) * 100) : 0, sections };
};

export const withSpeaking = (r0: HomeworkResult): HomeworkResult => {
  const r = fixOldWriting(r0);
  const sp = Number(r.speakingScore);
  const mx = Number(r.speakingMax);
  if (r.speakingScore === undefined || !Number.isFinite(sp) || !Number.isFinite(mx) || mx <= 0) return r;
  const score = Math.round((Number(r.score) + sp) * 100) / 100;
  const total = Number(r.total) + mx;
  return { ...r, autoScore: r0.score, autoTotal: r0.total, score, total, percent: total ? Math.round((score / total) * 100) : 0 } as HomeworkResult;
};

const RESULTS_CACHE = new Map<string, { t: number; v: HomeworkResult[] }>();
export const clearResultsCache = () => RESULTS_CACHE.clear();

export const studentHubService = {
  /* ---------- Homework (admin records done / missed) ---------- */
  async addHomeworkRecord(p: { studentId: string; title: string; date: string; done: boolean }): Promise<void> {
    const id = newId('HW');
    await setDoc(doc(db, 'homework', id), {
      id,
      studentId: p.studentId,
      titleEn: p.title,
      titleAr: p.title,
      dueDate: p.date,
      status: p.done ? 'submitted' : 'missed',
      pointsAward: '',
      createdAt: new Date().toISOString()
    });
  },

  async getHomeworkFor(studentId: string): Promise<any[]> {
    const snap = await getDocs(query(collection(db, 'homework'), where('studentId', '==', studentId)));
    return snap.docs.map((d) => ({ ...(d.data() as any), id: d.id }));
  },

  async deleteHomework(id: string): Promise<void> {
    await deleteDoc(doc(db, 'homework', id));
  },

  /* ---------- Attendance (commitment) ---------- */
  async addAttendance(p: { studentId: string; date: string; present: boolean }): Promise<void> {
    // معرّف ثابت لكل طالب ويوم: تسجيل نفس اليوم مرة ثانية يستبدل الأول
    const id = `${p.studentId}_${p.date}`;
    await setDoc(doc(db, 'attendance', id), {
      id,
      studentId: p.studentId,
      date: p.date,
      present: p.present,
      createdAt: new Date().toISOString()
    });
  },

  async getAttendanceFor(studentId: string): Promise<AttendanceRecord[]> {
    const snap = await getDocs(query(collection(db, 'attendance'), where('studentId', '==', studentId)));
    return snap.docs.map((d) => ({ ...(d.data() as any), id: d.id } as AttendanceRecord));
  },

  async deleteAttendance(id: string): Promise<void> {
    await deleteDoc(doc(db, 'attendance', id));
  },

  /* ---------- Course materials ---------- */
  async getAllMaterials(): Promise<CourseMaterials[]> {
    const snap = await getDocs(collection(db, 'course_materials'));
    return snap.docs.map((d) => ({ ...(d.data() as any), id: d.id } as CourseMaterials));
  },

  async getMaterialsForLevel(level: string): Promise<CourseMaterials[]> {
    const snap = await getDocs(query(collection(db, 'course_materials'), where('level', '==', level)));
    return snap.docs.map((d) => ({ ...(d.data() as any), id: d.id } as CourseMaterials));
  },

  async saveMaterials(m: Omit<CourseMaterials, 'id' | 'updatedAt'>): Promise<void> {
    await setDoc(
      doc(db, 'course_materials', m.courseId),
      clean({ ...m, id: m.courseId, updatedAt: new Date().toISOString() })
    );
  },

  /* ---------- Library (published books & magazine) ---------- */
  // للطالب: كل ما ليس مخفيًا (للعامة + للطلاب)
  async getPublishedLibrary(): Promise<any[]> {
    let docs: any[];
    try {
      const snap = await getDocs(query(collection(db, 'library_materials'), where('audience', 'in', ['public', 'members', 'students'])));
      docs = snap.docs.map((d) => ({ ...(d.data() as any), id: d.id }));
    } catch {
      docs = await this.getPublicLibrary();
    }
    return docs
      .sort((a, b) => String(b.addedAt || '').localeCompare(String(a.addedAt || '')));
  },

  // للحساب المجاني (زائر مسجّل): للعامة + للمسجّلين
  async getMembersLibrary(): Promise<any[]> {
    const snap = await getDocs(query(collection(db, 'library_materials'), where('audience', 'in', ['public', 'members'])));
    return snap.docs
      .map((d) => ({ ...(d.data() as any), id: d.id }))
      .sort((a, b) => String(b.addedAt || '').localeCompare(String(a.addedAt || '')));
  },

  // للزوار: المواد المنشورة للعامة فقط
  async getPublicLibrary(): Promise<any[]> {
    const snap = await getDocs(query(collection(db, 'library_materials'), where('audience', '==', 'public')));
    return snap.docs
      .map((d) => ({ ...(d.data() as any), id: d.id }))
      .sort((a, b) => String(b.addedAt || '').localeCompare(String(a.addedAt || '')));
  },

  /* ---------- Testimonials (student feedback, needs admin approval) ---------- */
  async submitTestimonial(p: { studentId: string; name: string; level?: string; text: string; rating: number }): Promise<void> {
    const id = newId('REV');
    const text = p.text.trim().slice(0, 1000);
    await setDoc(doc(db, 'testimonials', id), {
      id,
      studentNameEn: p.name,
      studentNameAr: p.name,
      roleEn: 'Student',
      roleAr: 'طالب',
      level: p.level || '',
      quoteEn: text,
      quoteAr: text,
      rating: Math.max(1, Math.min(5, Math.round(p.rating))),
      isApproved: false,
      // معرّف الطالب المشترك: يثبت أن التقييم موثّق
      studentId: p.studentId,
      submittedAt: new Date().toISOString()
    });
  },

  async getApprovedTestimonials(): Promise<any[]> {
    return withLocalCache('testimonials', 6 * HOURS, async () => {
      const snap = await getDocs(query(collection(db, 'testimonials'), where('isApproved', '==', true)));
      return snap.docs
        .map((d) => ({ ...(d.data() as any), id: d.id }))
        .sort((a, b) => String(b.submittedAt || '').localeCompare(String(a.submittedAt || '')));
    });
  },

  /* ---------- Messages between student and academy ---------- */
  async sendStudentMessage(p: {
    studentId: string;
    name: string;
    email: string;
    subject: string;
    message: string;
    teacherId?: string;
    audio?: { blob: Blob; mime: string; seconds: number } | null;
  }): Promise<void> {
    const id = newId('MSG');
    // التسجيل أولًا، ثم الرسالة التي تشير إليه
    const audioParts = p.audio ? await saveMessageAudio(id, 'msg', p.audio, { studentId: p.studentId, teacherId: p.teacherId }) : 0;
    const text = p.message.trim() || '🎙️ رسالة صوتية';
    await setDoc(doc(db, 'contact_messages', id), {
      id,
      name: p.name.trim().slice(0, 100),
      email: p.email.trim().slice(0, 150),
      subject: p.subject.trim().slice(0, 200),
      message: text.slice(0, 3000),
      status: 'new',
      submittedAt: new Date().toISOString(),
      studentId: p.studentId,
      ...(p.teacherId ? { teacherId: p.teacherId } : {}),
      ...(audioParts ? { audioParts, audioSeconds: Math.min(3600, Math.max(1, p.audio!.seconds)) } : {})
    });
  },

  // بلاغ عن رسالة (الطالبة على رسالتها، والمعلمة على رسائل طلابها)
  async reportMessage(id: string, by: 'student' | 'teacher', reason: string): Promise<void> {
    await updateDoc(doc(db, 'contact_messages', id), {
      reported: true,
      reportReason: reason.trim().slice(0, 500),
      reportedBy: by,
      reportedAt: new Date().toISOString()
    });
  },

  // الأكاديمية تغلق البلاغ
  async clearReport(id: string): Promise<void> {
    await updateDoc(doc(db, 'contact_messages', id), { reported: false });
  },

  async getMyMessages(studentId: string): Promise<StudentMessage[]> {
    const snap = await getDocs(query(collection(db, 'contact_messages'), where('studentId', '==', studentId)));
    return snap.docs
      .map((d) => ({ ...(d.data() as any), id: d.id } as StudentMessage))
      .sort((a, b) => (b.submittedAt || '').localeCompare(a.submittedAt || ''));
  },

  async replyToMessage(
    id: string,
    reply: string,
    opts: { by?: 'teacher' | 'academy'; studentId?: string; teacherId?: string; audio?: { blob: Blob; mime: string; seconds: number } | null } = {}
  ): Promise<{ replyAudioParts?: number; replyAudioSeconds?: number }> {
    const replyAudioParts =
      opts.audio && opts.studentId ? await saveMessageAudio(id, 'reply', opts.audio, { studentId: opts.studentId, teacherId: opts.teacherId }) : 0;
    const extra = replyAudioParts ? { replyAudioParts, replyAudioSeconds: Math.min(3600, Math.max(1, opts.audio!.seconds)) } : {};
    await updateDoc(doc(db, 'contact_messages', id), {
      reply: (reply.trim() || '🎙️ رد صوتي').slice(0, 3000),
      repliedAt: new Date().toISOString(),
      status: 'replied',
      ...(opts.by ? { repliedBy: opts.by } : {}),
      ...extra
    });
    return extra;
  },

  /* ---------- Interactive homework site (EFHOMEWORK) ---------- */
  async saveHomeworkResult(
    p: Omit<HomeworkResult, 'id' | 'percent' | 'createdAt' | 'hasAnswers' | 'audioCount'>,
    extra: { answers?: HomeworkAnswer[]; audio?: { task: string; data: string }[] } = {}
  ): Promise<string> {
    const id = newId('HWR');
    const strList = (a: any, max: number) => (Array.isArray(a) ? a.slice(0, max).map((x) => String(x).slice(0, 80)) : undefined);
    const sections = Array.isArray(p.sections)
      ? p.sections.slice(0, 20).map((x) => ({ name: String(x.name || '').slice(0, 60), ok: Math.max(0, Number(x.ok) || 0), n: Math.max(0, Number(x.n) || 0) }))
      : undefined;
    // الإجابات: مستند منفصل، مع حد لحجمه
    let answers = Array.isArray(extra.answers) ? extra.answers.slice(0, 400) : [];
    let json = JSON.stringify(answers);
    while (json.length > 600000 && answers.length) {
      answers = answers.slice(0, Math.floor(answers.length * 0.8));
      json = JSON.stringify(answers);
    }
    const audio = (Array.isArray(extra.audio) ? extra.audio : [])
      .filter((a) => typeof a?.data === 'string' && a.data.startsWith('data:audio/') && a.data.length <= 900000)
      .slice(0, 10);
    const total = Math.max(0, Math.round(p.total));
    // الدرجة الجزئية تبقى بكسورها (مثل 37.75)
    const score = Math.max(0, Math.min(total, Math.round(p.score * 100) / 100));
    await setDoc(
      doc(db, 'homework_results', id),
      clean({
        id,
        studentId: p.studentId,
        studentName: p.studentName.slice(0, 100),
        groupId: p.groupId || undefined,
        teacherId: p.teacherId || undefined,
        kind: p.kind,
        itemId: p.itemId.slice(0, 80),
        title: p.title.slice(0, 150),
        score,
        total,
        percent: total ? Math.round((score / total) * 100) : 0,
        createdAt: new Date().toISOString(),
        sections,
        strengths: strList(p.strengths, 12),
        weaknesses: strList(p.weaknesses, 12),
        hasAnswers: answers.length > 0,
        audioCount: audio.length
      })
    );
    const base = { studentId: p.studentId, teacherId: p.teacherId || undefined, createdAt: new Date().toISOString() };
    if (answers.length) {
      try {
        await setDoc(doc(db, 'homework_answers', id), clean({ ...base, json }));
      } catch (err) {
        console.error('Could not save answers:', err);
      }
    }
    for (let i = 0; i < audio.length; i++) {
      try {
        await setDoc(doc(db, 'homework_audio', `${id}_${i}`), clean({ ...base, resultId: id, idx: i, task: String(audio[i].task || '').slice(0, 300), data: audio[i].data }));
      } catch (err) {
        console.error('Could not save recording:', err);
      }
    }
    return id;
  },

  // معرّف ثابت للحل غير المكتمل لكل طالبة ودرس
  partialId(studentId: string, itemId: string) {
    return `PART_${studentId}_${String(itemId).replace(/[^A-Za-z0-9_-]/g, '').slice(0, 60)}`.slice(0, 128);
  },

  async savePartialResult(p: {
    studentId: string;
    studentName: string;
    groupId?: string;
    teacherId?: string;
    itemId: string;
    title: string;
    score: number;
    total: number;
    done: number;
    sections?: { name: string; ok: number; n: number }[];
    strengths?: string[];
    weaknesses?: string[];
    answers?: HomeworkAnswer[];
  }): Promise<void> {
    const id = this.partialId(p.studentId, p.itemId);
    // إجابات الحل غير المكتمل: تظهر للإدارة والمعلم مثل الحل الكامل
    let answers = Array.isArray(p.answers) ? p.answers.slice(0, 400) : [];
    let json = JSON.stringify(answers);
    while (json.length > 600000 && answers.length) {
      answers = answers.slice(0, Math.floor(answers.length * 0.8));
      json = JSON.stringify(answers);
    }
    let hasAnswers = false;
    if (answers.length) {
      try {
        await setDoc(doc(db, 'homework_answers', id), clean({ studentId: p.studentId, teacherId: p.teacherId || undefined, createdAt: new Date().toISOString(), json }));
        hasAnswers = true;
      } catch (err) {
        console.error('Could not save partial answers:', err);
      }
    }
    const total = Math.max(1, Math.round(p.total));
    const score = Math.max(0, Math.min(total, Math.round(p.score * 100) / 100));
    const strList = (a: any, max: number) => (Array.isArray(a) ? a.slice(0, max).map((x) => String(x).slice(0, 80)) : undefined);
    await setDoc(
      doc(db, 'homework_results', id),
      clean({
        id,
        studentId: p.studentId,
        studentName: p.studentName.slice(0, 100),
        groupId: p.groupId || undefined,
        teacherId: p.teacherId || undefined,
        kind: 'lesson',
        itemId: p.itemId.slice(0, 80),
        title: p.title.slice(0, 150),
        score,
        total,
        percent: Math.round((score / total) * 100),
        createdAt: new Date().toISOString(),
        sections: Array.isArray(p.sections)
          ? p.sections.slice(0, 20).map((x) => ({ name: String(x.name || '').slice(0, 60), ok: Math.max(0, Number(x.ok) || 0), n: Math.max(0, Number(x.n) || 0) }))
          : undefined,
        strengths: strList(p.strengths, 12),
        weaknesses: strList(p.weaknesses, 12),
        hasAnswers,
        partial: true,
        done: Math.max(0, Math.min(total, Math.round(p.done)))
      })
    );
  },

  async deletePartialResult(studentId: string, itemId: string): Promise<void> {
    try {
      await deleteDoc(doc(db, 'homework_results', this.partialId(studentId, itemId)));
    } catch {
      /* لا يوجد حل غير مكتمل */
    }
    await deleteDoc(doc(db, 'homework_answers', this.partialId(studentId, itemId))).catch(() => undefined);
  },

  async getHomeworkResult(id: string): Promise<HomeworkResult | null> {
    const snap = await getDoc(doc(db, 'homework_results', id));
    return snap.exists() ? ({ ...(snap.data() as any), id: snap.id } as HomeworkResult) : null;
  },

  async getHomeworkAnswers(id: string): Promise<HomeworkAnswer[]> {
    const snap = await getDoc(doc(db, 'homework_answers', id));
    if (!snap.exists()) return [];
    try {
      return JSON.parse(String((snap.data() as any).json || '[]'));
    } catch {
      return [];
    }
  },

  async getHomeworkAudio(id: string, count: number): Promise<HomeworkAudio[]> {
    const out: HomeworkAudio[] = [];
    for (let i = 0; i < count; i++) {
      const snap = await getDoc(doc(db, 'homework_audio', `${id}_${i}`));
      if (snap.exists()) {
        const d = snap.data() as any;
        out.push({ idx: i, task: String(d.task || ''), data: String(d.data || '') });
      }
    }
    return out;
  },

  // حذف تسجيلات المحادثة لتوفير مساحة قاعدة البيانات (للإدارة)
  async deleteHomeworkAudio(id: string, count: number): Promise<void> {
    for (let i = 0; i < count; i++) {
      try {
        await deleteDoc(doc(db, 'homework_audio', `${id}_${i}`));
      } catch {
        // المستند غير موجود
      }
    }
    await updateDoc(doc(db, 'homework_results', id), { audioCount: 0, audioDeleted: true });
  },

  // تعديل الدرجة يدويًا (الإدارة أو معلمة الطالب). origScore تُحفظ مرة واحدة فقط
  async setHomeworkScore(r: HomeworkResult, score: number): Promise<{ score: number; percent: number; origScore: number }> {
    RESULTS_CACHE.clear();
    const sc = Math.max(0, Math.min(r.total, Math.round(score * 100) / 100));
    const percent = r.total ? Math.round((sc / r.total) * 100) : 0;
    const origScore = r.origScore !== undefined ? r.origScore : r.score;
    await updateDoc(doc(db, 'homework_results', r.id), { score: sc, percent, origScore, manual: sc !== origScore });
    return { score: sc, percent, origScore };
  },

  // بعد مراجعة الإشراف: نعيد حساب كل جزء ونقاط القوة والضعف من درجات الأسئلة الجديدة
  async markHomeworkReviewed(r: HomeworkResult, answers: HomeworkAnswer[]): Promise<Pick<HomeworkResult, 'sections' | 'strengths' | 'weaknesses' | 'reviewed'>> {
    RESULTS_CACHE.clear();
    const old = Array.isArray(r.sections) ? r.sections : [];
    // اسم كل جزء في التقرير كما حفظه الموقع (بالترتيب نفسه)
    const st = [...(r.strengths || [])];
    const wk = [...(r.weaknesses || [])];
    const label = new Map<string, string>();
    old.forEach((g) => {
      if (!g.n) return;
      const l = g.ok / g.n >= 0.8 ? st.shift() : wk.shift();
      label.set(g.name, l || g.name);
    });
    const sum = new Map<string, { ok: number; n: number }>();
    answers.forEach((a) => {
      const k = String(a.s || '').slice(0, 60);
      const x = sum.get(k) || { ok: 0, n: 0 };
      x.ok += Number(a.g) || 0;
      x.n += Number(a.m) || 0;
      sum.set(k, x);
    });
    const names = old.length ? old.map((g) => g.name) : [...sum.keys()];
    sum.forEach((_, k) => {
      if (!names.includes(k)) names.push(k);
    });
    const sections = names.slice(0, 20).map((name) => {
      const x = sum.get(name);
      const g = old.find((o) => o.name === name);
      return { name, ok: Math.round((x ? x.ok : g?.ok || 0) * 100) / 100, n: x ? x.n : g?.n || 0 };
    });
    const lb = (g: { name: string }) => (label.get(g.name) || g.name).slice(0, 80);
    const out = {
      sections,
      strengths: sections.filter((g) => g.n && g.ok / g.n >= 0.8).map(lb).slice(0, 12),
      weaknesses: sections.filter((g) => g.n && g.ok / g.n < 0.8).map(lb).slice(0, 12),
      reviewed: true
    };
    await updateDoc(doc(db, 'homework_results', r.id), out);
    return out;
  },

  // حفظ تصحيح الأسئلة يدويًا (درجة كل سؤال)
  async saveHomeworkAnswers(id: string, answers: HomeworkAnswer[]): Promise<void> {
    await updateDoc(doc(db, 'homework_answers', id), { json: JSON.stringify(answers) });
  },

  // درجة المحادثة من المعلمة
  async gradeHomeworkSpeaking(id: string, score: number, max: number): Promise<void> {
    await updateDoc(doc(db, 'homework_results', id), { speakingScore: score, speakingMax: max });
  },

  // يسجّل أن النجوم مُنحت لهذه النتيجة حتى لا تُمنح مرتين
  async markHomeworkStars(id: string, stars: number): Promise<void> {
    RESULTS_CACHE.clear();
    await updateDoc(doc(db, 'homework_results', id), { starsGiven: stars });
  },

  // كل واجب يظهر مرة واحدة: أول حلّ مكتمل هو المعتمد (إعادة الحل للتدريب لا تُحسب)،
  // و«غير المكتمل» يظهر فقط إن لم يكتمل الواجب بعد
  firstAttempts(list: HomeworkResult[]): HomeworkResult[] {
    const asc = [...list].sort((a, b) => (a.createdAt || '').localeCompare(b.createdAt || ''));
    const full = new Map<string, HomeworkResult>();
    const part = new Map<string, HomeworkResult>();
    asc.forEach((r) => {
      const k = `${r.studentId}|${r.itemId}`;
      if (r.partial) part.set(k, r);
      else if (!full.has(k)) full.set(k, r);
    });
    const out = [...full.values()];
    part.forEach((r, k) => {
      if (!full.has(k)) out.push(r);
    });
    return out.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
  },

  async getMyHomeworkResults(studentId: string): Promise<HomeworkResult[]> {
    const snap = await getDocs(query(collection(db, 'homework_results'), where('studentId', '==', studentId)));
    return this.firstAttempts(snap.docs.map((d) => withSpeaking({ ...(d.data() as any), id: d.id } as HomeworkResult)));
  },

  // للمعلم: يجب تمرير معرّفه حتى تسمح القواعد بالقراءة
  async getHomeworkResultsFor(studentId: string, teacherId?: string): Promise<HomeworkResult[]> {
    const q = teacherId
      ? query(collection(db, 'homework_results'), where('studentId', '==', studentId), where('teacherId', '==', teacherId))
      : query(collection(db, 'homework_results'), where('studentId', '==', studentId));
    const snap = await getDocs(q);
    return this.firstAttempts(snap.docs.map((d) => withSpeaking({ ...(d.data() as any), id: d.id } as HomeworkResult)));
  },

  // كل النتائج: للإدارة، أو لطلاب المعلم فقط
  // حذف نتيجة واجب/اختبار نهائيًا مع إجاباتها وتسجيلاتها (الإدارة فقط)
  async deleteHomeworkResult(r: { id: string; audioCount?: number }): Promise<void> {
    for (let i = 0; i < Math.max(Number(r.audioCount) || 0, 0); i++) {
      await deleteDoc(doc(db, 'homework_audio', `${r.id}_${i}`)).catch(() => undefined);
    }
    await deleteDoc(doc(db, 'homework_answers', r.id)).catch(() => undefined);
    await deleteDoc(doc(db, 'homework_results', r.id));
  },

  // ربط كل نتيجة بمعلم الطالب الحالي (حتى يرى المعلم النتائج القديمة لطلابه)
  async syncResultTeachers(): Promise<number> {
    const [us, rs] = await Promise.all([
      getDocs(query(collection(db, 'users'), where('role', '==', 'student'))),
      getDocs(collection(db, 'homework_results'))
    ]);
    const tmap: Record<string, string> = {};
    us.docs.forEach((d) => (tmap[d.id] = String((d.data() as any).teacherId || '')));
    let n = 0;
    for (const d of rs.docs) {
      const r: any = d.data();
      if (!(r.studentId in tmap)) continue;
      const want = tmap[r.studentId];
      if (String(r.teacherId || '') === want) continue;
      await updateDoc(d.ref, { teacherId: want ? want : deleteField() }).then(() => n++).catch(() => undefined);
    }
    return n;
  },

  async getAllHomeworkResults(teacherId?: string): Promise<HomeworkResult[]> {
    // نفس القائمة خلال دقيقتين لا تُقرأ مرة ثانية (التنقل بين الصفحات كان يعيد قراءة كل النتائج)
    const ck = teacherId || '*';
    const hit = RESULTS_CACHE.get(ck);
    if (hit && Date.now() - hit.t < 2 * 60 * 1000) return hit.v;
    const v = await this.getAllHomeworkResultsFresh(teacherId);
    RESULTS_CACHE.set(ck, { t: Date.now(), v });
    return v;
  },

  async getAllHomeworkResultsFresh(teacherId?: string): Promise<HomeworkResult[]> {
    const q = teacherId
      ? query(collection(db, 'homework_results'), where('teacherId', '==', teacherId))
      : collection(db, 'homework_results');
    const snap = await getDocs(q);
    return this.firstAttempts(snap.docs.map((d) => withSpeaking({ ...(d.data() as any), id: d.id } as HomeworkResult)));
  },

  async saveHomeworkProgress(uid: string, data: Record<string, string>): Promise<void> {
    const json = JSON.stringify(data || {});
    if (json.length > 200000) return;
    await setDoc(doc(db, 'homework_progress', uid), { json, updatedAt: new Date().toISOString() });
  },

  async getHomeworkProgress(uid: string): Promise<Record<string, string>> {
    const snap = await getDoc(doc(db, 'homework_progress', uid));
    if (!snap.exists()) return {};
    try {
      return JSON.parse(String((snap.data() as any).json || '{}'));
    } catch {
      return {};
    }
  },

  /* ---------- Community ---------- */
  async getPosts(max = 40): Promise<CommunityPost[]> {
    const snap = await getDocs(query(collection(db, 'community_posts'), orderBy('createdAt', 'desc'), limit(max)));
    return snap.docs.map((d) => ({ likes: [], ...(d.data() as any), id: d.id } as CommunityPost));
  },

  async createPost(p: Omit<CommunityPost, 'id' | 'likes' | 'createdAt'>): Promise<void> {
    const id = newId('POST');
    await setDoc(
      doc(db, 'community_posts', id),
      clean({ ...p, id, likes: [], createdAt: new Date().toISOString() })
    );
  },

  async deletePost(id: string): Promise<void> {
    const comments = await getDocs(collection(db, 'community_posts', id, 'comments'));
    await Promise.all(comments.docs.map((c) => deleteDoc(c.ref)));
    await deleteDoc(doc(db, 'community_posts', id));
  },

  async toggleLike(postId: string, uid: string, liked: boolean): Promise<void> {
    await updateDoc(doc(db, 'community_posts', postId), {
      likes: liked ? arrayRemove(uid) : arrayUnion(uid)
    });
  },

  async getComments(postId: string): Promise<CommunityComment[]> {
    const snap = await getDocs(query(collection(db, 'community_posts', postId, 'comments'), orderBy('createdAt', 'asc')));
    return snap.docs.map((d) => ({ ...(d.data() as any), id: d.id } as CommunityComment));
  },

  async addComment(postId: string, c: Omit<CommunityComment, 'id' | 'createdAt'>): Promise<void> {
    const id = newId('CMT');
    await setDoc(doc(db, 'community_posts', postId, 'comments', id), clean({
      ...c,
      id,
      text: c.text.trim().slice(0, 1000),
      createdAt: new Date().toISOString()
    }));
  },

  async deleteComment(postId: string, commentId: string): Promise<void> {
    await deleteDoc(doc(db, 'community_posts', postId, 'comments', commentId));
  }
};

/* ------------------------------ Media helpers ------------------------------ */

// تصغير الصورة وضغطها حتى تناسب حد الحجم
export const compressImage = (file: File, maxSide = 1280): Promise<string> =>
  new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      let { width, height } = img;
      const scale = Math.min(1, maxSide / Math.max(width, height));
      width = Math.round(width * scale);
      height = Math.round(height * scale);
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return reject(new Error('Canvas not supported'));
      ctx.drawImage(img, 0, 0, width, height);
      for (const q of [0.82, 0.7, 0.6, 0.5, 0.4]) {
        const data = canvas.toDataURL('image/jpeg', q);
        if (data.length <= MAX_MEDIA_CHARS) return resolve(data);
      }
      if (maxSide > 640) {
        compressImage(file, Math.round(maxSide * 0.7)).then(resolve, reject);
      } else {
        reject(new Error('Image too large'));
      }
    };
    img.onerror = () => reject(new Error('Could not read image'));
    img.src = url;
  });

// صورة شخصية مربعة صغيرة (قص من الوسط) لتُحفظ داخل ملف المستخدم
export const squarePhoto = (file: File, side = 192): Promise<string> =>
  new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      const s = Math.min(img.width, img.height);
      const canvas = document.createElement('canvas');
      canvas.width = side;
      canvas.height = side;
      const ctx = canvas.getContext('2d');
      if (!ctx) return reject(new Error('Canvas not supported'));
      ctx.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, side, side);
      resolve(canvas.toDataURL('image/jpeg', 0.82));
    };
    img.onerror = () => reject(new Error('Could not read image'));
    img.src = url;
  });

export const blobToDataUrl = (blob: Blob): Promise<string> =>
  new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(r.error);
    r.readAsDataURL(blob);
  });

// يقبل روابط يوتيوب وجوجل درايف وأي رابط https
export const isSafeUrl = (u: string): boolean => /^https:\/\/[^\s]+$/i.test(u.trim());
