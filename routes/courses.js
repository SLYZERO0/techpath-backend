// ─────────────────────────────────────────
//  routes/courses.js — Course & Progress
// ─────────────────────────────────────────
const express = require('express');
const supabase = require('../database');
const { requireAuth, requireActiveSubscription } = require('../middleware/auth');

const router = express.Router();

// All course routes require login + active subscription
router.use(requireAuth);
router.use(requireActiveSubscription);

// ── GET ALL COURSES ───────────────────────
// GET /api/courses
router.get('/', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('courses')
      .select('id, title, description, icon, level, tag, lesson_count, duration, thumbnail_color')
      .order('created_at', { ascending: true });

    if (error) throw error;

    // Get user's progress for each course
    const { data: progress } = await supabase
      .from('user_progress')
      .select('course_id, completed_lessons, last_lesson_id')
      .eq('user_id', req.user.id);

    const progressMap = {};
    (progress || []).forEach(p => { progressMap[p.course_id] = p; });

    const coursesWithProgress = data.map(course => ({
      ...course,
      progress: progressMap[course.id] || { completed_lessons: 0, last_lesson_id: null }
    }));

    res.json(coursesWithProgress);
  } catch (err) {
    console.error('Courses error:', err);
    res.status(500).json({ error: 'Could not load courses.' });
  }
});

// ── GET SINGLE COURSE WITH LESSONS ────────
// GET /api/courses/:id
router.get('/:id', async (req, res) => {
  try {
    const { data: course, error } = await supabase
      .from('courses')
      .select(`
        *,
        lessons (id, title, duration_minutes, order_index, is_free)
      `)
      .eq('id', req.params.id)
      .single();

    if (error || !course) {
      return res.status(404).json({ error: 'Course not found.' });
    }

    res.json(course);
  } catch (err) {
    res.status(500).json({ error: 'Could not load course.' });
  }
});

// ── GET LESSON CONTENT ────────────────────
// GET /api/courses/:courseId/lessons/:lessonId
router.get('/:courseId/lessons/:lessonId', async (req, res) => {
  try {
    const { data: lesson, error } = await supabase
      .from('lessons')
      .select('*')
      .eq('id', req.params.lessonId)
      .eq('course_id', req.params.courseId)
      .single();

    if (error || !lesson) {
      return res.status(404).json({ error: 'Lesson not found.' });
    }

    res.json(lesson);
  } catch (err) {
    res.status(500).json({ error: 'Could not load lesson.' });
  }
});

// ── MARK LESSON COMPLETE ──────────────────
// POST /api/courses/:courseId/lessons/:lessonId/complete
router.post('/:courseId/lessons/:lessonId/complete', async (req, res) => {
  const { courseId, lessonId } = req.params;
  const userId = req.user.id;

  try {
    // Upsert progress record
    const { error } = await supabase
      .from('user_progress')
      .upsert({
        user_id: userId,
        course_id: courseId,
        last_lesson_id: lessonId,
        updated_at: new Date().toISOString()
      });

    // Log completed lesson
    await supabase.from('completed_lessons').upsert({
      user_id: userId,
      course_id: courseId,
      lesson_id: lessonId,
      completed_at: new Date().toISOString()
    });

    if (error) throw error;
    res.json({ message: 'Lesson marked complete!' });
  } catch (err) {
    res.status(500).json({ error: 'Could not save progress.' });
  }
});

module.exports = router;
