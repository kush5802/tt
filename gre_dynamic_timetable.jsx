import React, { useState, useEffect, useRef } from 'react';
import { ChevronDown, ChevronUp, Clock, AlertCircle, TrendingUp, Calendar, Plus, Trash2, Zap } from 'lucide-react';

const GREDynamicTimetable = () => {
  const [currentDate, setCurrentDate] = useState(new Date(2026, 3, 13)); // Apr 13, 2026
  const examDate = new Date(2026, 4, 4); // May 4, 2026

  // Core timetable data
  const coreWeekdayTasks = [
    { id: 'hf-morning', name: 'HF Word List (active recall)', duration: 20, time: '9:00-9:20', type: 'vocab', category: 'essential' },
    { id: 'notebook-rev', name: 'Notebook Revision (last 3 days)', duration: 25, time: '9:20-9:45', type: 'vocab', category: 'essential' },
    { id: 'tc-se-morning', name: '15 TC/SE timed (1.5 min each)', duration: 30, time: '9:45-10:15', type: 'verbal', category: 'essential' },
    { id: 'rc-morning', name: '5 RC passages + argument mapping', duration: 30, time: '10:15-10:45', type: 'rc', category: 'essential' },
    { id: 'topic-test', name: 'Quant topic test (weak area)', duration: 45, time: '10:45-11:30', type: 'quant', category: 'essential' },
    { id: 'office', name: 'Office (Gregmat HF words + Magoosh)', duration: 570, time: '12:00-21:30', type: 'vocab', category: 'flexible' },
    { id: 'awa-evening', name: 'AWA (timed essay or learning)', duration: 30, time: '22:00-22:30', type: 'awa', category: 'essential' },
    { id: 'quant-section', name: 'Full quant section (27q, 35min, 90sec rule)', duration: 45, time: '22:30-23:15', type: 'quant', category: 'essential' },
    { id: 'tc-se-evening', name: '15 TC/SE timed', duration: 30, time: '23:15-23:45', type: 'verbal', category: 'essential' },
    { id: 'lexicon', name: 'Lexicon (3-4 pages slowly)', duration: 25, time: '23:45-00:10', type: 'vocab', category: 'essential' },
  ];

  const coreWeekendTasks = [
    { id: 'hf-weekend', name: 'HF Word List (active recall)', duration: 20, time: '9:30-9:50', type: 'vocab', category: 'essential' },
    { id: 'notebook-weekend', name: 'Notebook Revision (full week)', duration: 25, time: '9:50-10:15', type: 'vocab', category: 'essential' },
    { id: 'tc-se-weekend', name: '20 TC/SE timed', duration: 30, time: '10:15-10:45', type: 'verbal', category: 'essential' },
    { id: 'rc-weekend', name: '5 RC passages + argument mapping', duration: 30, time: '10:45-11:15', type: 'rc', category: 'essential' },
    { id: 'awa-weekend', name: 'AWA timed essay', duration: 60, time: '11:15-12:15', type: 'awa', category: 'essential' },
    { id: 'mock-1', name: 'Full mock (2h45m, tutor/official)', duration: 165, time: '12:30-15:15', type: 'mock', category: 'essential' },
    { id: 'mock-review-1', name: 'Review mock 1 errors + log', duration: 60, time: '15:30-16:30', type: 'review', category: 'essential' },
    { id: 'mock-2', name: 'Full mock 2 (2h45m)', duration: 165, time: '16:45-19:30', type: 'mock', category: 'essential' },
    { id: 'mock-review-2', name: 'Review mock 2 errors + log', duration: 60, time: '19:30-20:30', type: 'review', category: 'essential' },
    { id: 'awa-review', name: 'Read one 6.0 AWA essay', duration: 30, time: '20:30-21:00', type: 'awa', category: 'essential' },
    { id: 'lexicon-weekend', name: 'Lexicon + notebook new words', duration: 30, time: '21:00-21:30', type: 'vocab', category: 'essential' },
  ];

  // Mock schedule (fixed)
  const mockSchedule = {
    '2026-04-18': 'Tutor 1',
    '2026-04-19': 'Tutor 2',
    '2026-04-25': 'Tutor 3',
    '2026-04-26': 'ETS PowerPrep 1',
    '2026-04-27': 'Tutor 4',
    '2026-04-29': 'Tutor 5',
    '2026-04-30': 'Tutor 6',
    '2026-05-02': 'ETS PowerPrep 2',
  };

  const awaSchedule = {
    '2026-04-13': 'Read ETS guide + 2 sample essays',
    '2026-04-14': 'Write 1 Argument untimed',
    '2026-04-15': 'Write 1 Issue timed (30 min)',
    '2026-04-16': 'Write 1 Argument timed (30 min)',
    '2026-04-17': 'Write 1 Issue timed (30 min)',
    '2026-04-18': 'Read 1 sample essay',
    '2026-04-19': '2 essays timed (Issue + Argument)',
    '2026-04-20': 'Issue timed',
    '2026-04-21': 'Argument timed',
    '2026-04-22': 'Issue timed',
    '2026-04-23': 'Argument timed',
    '2026-04-24': 'Issue timed',
  };

  // State management
  const [todaySchedule, setTodaySchedule] = useState([]);
  const [weekSchedule, setWeekSchedule] = useState([]);
  const [completedTasks, setCompletedTasks] = useState({});
  const [deferredTasks, setDeferredTasks] = useState({});
  const [dailyLog, setDailyLog] = useState([]);
  const [taskHistory, setTaskHistory] = useState([]);
  const [errorLog, setErrorLog] = useState([]);
  const [energyLevels, setEnergyLevels] = useState({});
  const [activeTab, setActiveTab] = useState('today');
  const [expandedDay, setExpandedDay] = useState(null);
  const [showAIRecommendation, setShowAIRecommendation] = useState(false);
  const [aiRecommendation, setAiRecommendation] = useState('');
  const [loading, setLoading] = useState(false);

  // Initialize schedule
  useEffect(() => {
    generateTodaySchedule();
    generateWeekSchedule();
    loadPersistentData();
  }, [currentDate]);

  const generateTodaySchedule = () => {
    const dayOfWeek = currentDate.getDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    const baseTasks = isWeekend ? coreWeekendTasks : coreWeekdayTasks;
    
    // Check for mocks and AWA overrides
    const dateStr = currentDate.toISOString().split('T')[0];
    const enhancedTasks = baseTasks.map(task => {
      if (mockSchedule[dateStr]) {
        if (task.id === 'mock-1' || task.id === 'mock-2') {
          return { ...task, name: `${task.name.split('(')[0]}(${mockSchedule[dateStr]})` };
        }
      }
      if (awaSchedule[dateStr] && (task.id === 'awa-evening' || task.id === 'awa-weekend')) {
        return { ...task, name: `AWA: ${awaSchedule[dateStr]}` };
      }
      return task;
    });
    
    setTodaySchedule(enhancedTasks);
  };

  const generateWeekSchedule = () => {
    const week = [];
    const startDate = new Date(currentDate);
    startDate.setDate(startDate.getDate() - startDate.getDay());
    
    for (let i = 0; i < 7; i++) {
      const date = new Date(startDate);
      date.setDate(date.getDate() + i);
      const dayOfWeek = date.getDay();
      const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
      const baseTasks = isWeekend ? coreWeekendTasks : coreWeekdayTasks;
      
      const dateStr = date.toISOString().split('T')[0];
      const enhancedTasks = baseTasks.map(task => {
        if (mockSchedule[dateStr] && (task.id === 'mock-1' || task.id === 'mock-2')) {
          return { ...task, name: `${task.name.split('(')[0]}(${mockSchedule[dateStr]})` };
        }
        if (awaSchedule[dateStr] && (task.id === 'awa-evening' || task.id === 'awa-weekend')) {
          return { ...task, name: `AWA: ${awaSchedule[dateStr]}` };
        }
        return task;
      });
      
      week.push({
        date: date.toISOString().split('T')[0],
        dayName: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][dayOfWeek],
        tasks: enhancedTasks,
      });
    }
    
    setWeekSchedule(week);
  };

  const loadPersistentData = async () => {
    try {
      const completed = await window.storage.get('gre:completed');
      if (completed) setCompletedTasks(JSON.parse(completed.value));
      
      const deferred = await window.storage.get('gre:deferred');
      if (deferred) setDeferredTasks(JSON.parse(deferred.value));
      
      const history = await window.storage.get('gre:taskhistory');
      if (history) setTaskHistory(JSON.parse(history.value));
      
      const errors = await window.storage.get('gre:errorlog');
      if (errors) setErrorLog(JSON.parse(errors.value));
      
      const energy = await window.storage.get('gre:energy');
      if (energy) setEnergyLevels(JSON.parse(energy.value));
    } catch (e) {
      console.log('First time setup');
    }
  };

  const savePersistentData = async (key, data) => {
    try {
      await window.storage.set(`gre:${key}`, JSON.stringify(data));
    } catch (e) {
      console.error(`Failed to save ${key}`, e);
    }
  };

  const toggleTaskCompletion = (taskId) => {
    const dateStr = currentDate.toISOString().split('T')[0];
    const key = `${dateStr}:${taskId}`;
    
    const updated = { ...completedTasks };
    updated[key] = !updated[key];
    setCompletedTasks(updated);
    savePersistentData('completed', updated);
  };

  const deferTask = async (taskId, targetDate) => {
    const dateStr = currentDate.toISOString().split('T')[0];
    const key = `${dateStr}:${taskId}`;
    
    const task = todaySchedule.find(t => t.id === taskId);
    if (!task) return;
    
    // Log deferral
    const historyEntry = {
      fromDate: dateStr,
      toDate: targetDate,
      taskId,
      taskName: task.name,
      timestamp: new Date().toISOString(),
    };
    
    const updated = [...taskHistory, historyEntry];
    setTaskHistory(updated);
    savePersistentData('taskhistory', updated);
    
    // Get AI recommendation for optimal reschedule
    await getAIRescheduleRecommendation(task, dateStr, targetDate);
  };

  const getAIRescheduleRecommendation = async (task, fromDate, suggestedDate) => {
    setLoading(true);
    try {
      const prompt = `You are a GRE prep scheduling assistant. A student wants to defer a task.

Task: "${task.name}" (Type: ${task.type}, Duration: ${task.duration} min)
From date: ${fromDate}
Suggested move to: ${suggestedDate}

Student's historical data:
- Energy levels (1-10): ${JSON.stringify(energyLevels).slice(0, 200)}
- Task deferral pattern: ${taskHistory.filter(h => h.taskId === task.id).length} times deferred
- Peak study windows: 10-11am (RC highest), 22:00-23:30 (quant highest)

Constraints:
- Mocks are UNMOVABLE (Sat/Sun only)
- AWA essays only evening (weekday) or morning (weekend)
- Quant sections ideally after RC for focus continuity
- No more than 4.5h focused work per day

Provide ONE specific recommendation:
1. Is the suggested date optimal? If not, what day/time slot is better?
2. What will shift in that day to accommodate? Any cascade reschedules needed?
3. If student has pattern of NOT completing deferred tasks, warn them.

Be concise. Format: "RECOMMENDATION: [day, time]. REASON: [1-2 sentences]. WARNING: [if applicable]"`;

      const resp = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 300,
          messages: [{ role: 'user', content: prompt }],
        }),
      });

      const data = await resp.json();
      const recommendation = data.content?.[0]?.text || 'Unable to generate recommendation';
      setAiRecommendation(recommendation);
      setShowAIRecommendation(true);
    } catch (e) {
      console.error('AI recommendation error', e);
      setAiRecommendation('Could not generate AI recommendation. Defer manually.');
      setShowAIRecommendation(true);
    }
    setLoading(false);
  };

  const logDailyCompletion = async (energyLevel, notes) => {
    const dateStr = currentDate.toISOString().split('T')[0];
    const completedCount = Object.keys(completedTasks).filter(k => k.startsWith(dateStr)).length;
    const totalTasks = todaySchedule.length;
    
    const entry = {
      date: dateStr,
      completedTasks: completedCount,
      totalTasks: totalTasks,
      completionRate: ((completedCount / totalTasks) * 100).toFixed(1),
      energyLevel,
      notes,
      timestamp: new Date().toISOString(),
    };
    
    const updated = [...dailyLog, entry];
    setDailyLog(updated);
    savePersistentData('dailylog', updated);
    
    // Trigger AI analysis
    await generateDailyAnalysis(energyLevel, notes, completedCount, totalTasks);
  };

  const generateDailyAnalysis = async (energyLevel, notes, completed, total) => {
    setLoading(true);
    try {
      const weekData = dailyLog.slice(-6);
      const prompt = `Analyze this GRE student's daily prep performance.

Today's summary:
- Completed: ${completed}/${total} tasks (${((completed/total)*100).toFixed(0)}%)
- Energy level: ${energyLevel}/10
- Notes: "${notes}"

This week's data:
${weekData.map(d => `${d.date}: ${d.completedTasks}/${d.totalTasks} (Energy: ${d.energyLevel}/10)`).join('\n')}

Error log patterns (if any):
- Quant mistakes this week: Check 90-sec rule adherence
- Verbal weakness: RC argument mapping vs TC/SE vocabulary
- Deferred tasks: Any pattern?

Provide a BRIEF (3-4 sentences) insight:
1. Are they on track for May 4 exam?
2. One specific actionable adjustment for tomorrow?
3. Any burnout warning signs?

Format: "INSIGHT: [analysis]. TOMORROW: [one adjustment]."`;

      const resp = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 250,
          messages: [{ role: 'user', content: prompt }],
        }),
      });

      const data = await resp.json();
      const analysis = data.content?.[0]?.text || '';
      setAiRecommendation(analysis);
      setShowAIRecommendation(true);
    } catch (e) {
      console.error('Daily analysis error', e);
    }
    setLoading(false);
  };

  const logError = (taskType, questionText, mistakeType, note) => {
    const entry = {
      date: currentDate.toISOString().split('T')[0],
      taskType,
      questionText,
      mistakeType,
      note,
      timestamp: new Date().toISOString(),
    };
    
    const updated = [...errorLog, entry];
    setErrorLog(updated);
    savePersistentData('errorlog', updated);
  };

  const getWeekCompletion = () => {
    const weekStart = new Date(currentDate);
    weekStart.setDate(weekStart.getDate() - currentDate.getDay());
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 6);
    
    let completed = 0, total = 0;
    Object.keys(completedTasks).forEach(key => {
      const [dateStr] = key.split(':');
      const date = new Date(dateStr);
      if (date >= weekStart && date <= weekEnd) {
        total++;
        if (completedTasks[key]) completed++;
      }
    });
    
    return { completed, total, rate: total > 0 ? ((completed / total) * 100).toFixed(0) : 0 };
  };

  const daysUntilExam = Math.ceil((examDate - currentDate) / (1000 * 60 * 60 * 24));

  // UI Components
  const TaskCard = ({ task, completed, onToggle, onDefer, dayDate }) => (
    <div style={{
      background: completed ? '#e8f5e9' : '#fff',
      border: `1px solid ${completed ? '#4caf50' : '#ddd'}`,
      borderRadius: '8px',
      padding: '12px',
      marginBottom: '8px',
      opacity: completed ? 0.7 : 1,
    }}>
      <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
        <input
          type="checkbox"
          checked={completed}
          onChange={onToggle}
          style={{ marginTop: '4px', cursor: 'pointer', width: '18px', height: '18px' }}
        />
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 600, fontSize: '14px', color: '#333' }}>
            {task.name}
          </div>
          <div style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>
            {task.time} • {task.duration} min
          </div>
          <div style={{
            display: 'inline-block',
            fontSize: '11px',
            background: task.category === 'essential' ? '#ffebee' : '#f0f4c3',
            color: task.category === 'essential' ? '#c62828' : '#827717',
            padding: '2px 6px',
            borderRadius: '4px',
            marginTop: '6px',
          }}>
            {task.category.toUpperCase()}
          </div>
        </div>
        {!completed && (
          <button
            onClick={() => onDefer(task.id, dayDate)}
            style={{
              background: '#e3f2fd',
              border: '1px solid #90caf9',
              borderRadius: '4px',
              padding: '4px 8px',
              fontSize: '12px',
              cursor: 'pointer',
              color: '#1976d2',
            }}
          >
            Defer
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div style={{
      fontFamily: '-apple-system, BlinkMacSystemFont, Segoe UI, sans-serif',
      background: '#f5f5f5',
      minHeight: '100vh',
      padding: '20px',
    }}>
      {/* Header */}
      <div style={{ maxWidth: '1200px', margin: '0 auto', marginBottom: '24px' }}>
        <h1 style={{ fontSize: '28px', marginBottom: '8px', color: '#1a1a1a' }}>
          GRE Dynamic Timetable
        </h1>
        <div style={{ display: 'flex', gap: '20px', fontSize: '14px', color: '#666' }}>
          <span>Today: {currentDate.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}</span>
          <span style={{ color: '#d32f2f', fontWeight: 600 }}>{daysUntilExam} days to exam</span>
          <span>Week completion: {getWeekCompletion().completed}/{getWeekCompletion().total} ({getWeekCompletion().rate}%)</span>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div style={{ maxWidth: '1200px', margin: '0 auto', marginBottom: '20px' }}>
        <div style={{ display: 'flex', gap: '12px', borderBottom: '2px solid #ddd' }}>
          {['today', 'week', 'errors', 'insights'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              style={{
                padding: '12px 24px',
                background: activeTab === tab ? '#1976d2' : 'transparent',
                color: activeTab === tab ? '#fff' : '#666',
                border: 'none',
                borderRadius: '4px 4px 0 0',
                cursor: 'pointer',
                fontWeight: 500,
                fontSize: '14px',
              }}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* AI Recommendation Banner */}
      {showAIRecommendation && (
        <div style={{
          maxWidth: '1200px',
          margin: '0 auto 20px',
          background: '#fff3e0',
          border: '1px solid #ffb74d',
          borderRadius: '8px',
          padding: '16px',
          display: 'flex',
          gap: '12px',
          alignItems: 'flex-start',
        }}>
          <Zap size={20} style={{ color: '#f57c00', flexShrink: 0 }} />
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 600, color: '#e65100', marginBottom: '4px' }}>AI Recommendation</div>
            <div style={{ fontSize: '14px', color: '#666', lineHeight: '1.5' }}>
              {aiRecommendation}
            </div>
          </div>
          <button
            onClick={() => setShowAIRecommendation(false)}
            style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '20px' }}
          >
            ×
          </button>
        </div>
      )}

      {/* Content */}
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        {activeTab === 'today' && (
          <div style={{ background: '#fff', borderRadius: '8px', padding: '24px' }}>
            <h2 style={{ fontSize: '20px', marginBottom: '20px', color: '#1a1a1a' }}>Today's Schedule</h2>
            <div>
              {todaySchedule.map((task, idx) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  completed={completedTasks[`${currentDate.toISOString().split('T')[0]}:${task.id}`]}
                  onToggle={() => toggleTaskCompletion(task.id)}
                  onDefer={deferTask}
                  dayDate={currentDate.toISOString().split('T')[0]}
                />
              ))}
            </div>
            
            {/* End of Day Log */}
            <div style={{ marginTop: '24px', paddingTop: '20px', borderTop: '1px solid #eee' }}>
              <h3 style={{ fontSize: '16px', marginBottom: '12px' }}>End of Day Summary</h3>
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                <div style={{ flex: 1, minWidth: '200px' }}>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '6px' }}>
                    Energy Level (1-10)
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="10"
                    defaultValue="5"
                    id="energy-slider"
                    style={{ width: '100%' }}
                  />
                </div>
                <button
                  onClick={() => {
                    const energy = document.getElementById('energy-slider').value;
                    const notes = document.getElementById('day-notes').value;
                    logDailyCompletion(energy, notes);
                  }}
                  style={{
                    background: '#4caf50',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '4px',
                    padding: '8px 16px',
                    cursor: 'pointer',
                    fontWeight: 600,
                  }}
                >
                  Log Day
                </button>
              </div>
              <textarea
                id="day-notes"
                placeholder="Notes (felt weak on RC, office too busy, etc.)"
                style={{
                  width: '100%',
                  padding: '8px',
                  marginTop: '12px',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  minHeight: '60px',
                  fontFamily: 'inherit',
                  fontSize: '13px',
                }}
              />
            </div>
          </div>
        )}

        {activeTab === 'week' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '16px' }}>
            {weekSchedule.map((dayData, idx) => (
              <div key={dayData.date} style={{ background: '#fff', borderRadius: '8px', overflow: 'hidden' }}>
                <div
                  onClick={() => setExpandedDay(expandedDay === idx ? null : idx)}
                  style={{
                    background: '#f5f5f5',
                    padding: '16px',
                    cursor: 'pointer',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    borderBottom: expandedDay === idx ? '1px solid #ddd' : 'none',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '16px', color: '#1a1a1a' }}>
                      {dayData.dayName} • {new Date(dayData.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </div>
                    <div style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>
                      {dayData.tasks.length} tasks • {dayData.tasks.reduce((sum, t) => sum + t.duration, 0)} min
                    </div>
                  </div>
                  {expandedDay === idx ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                </div>
                {expandedDay === idx && (
                  <div style={{ padding: '16px' }}>
                    {dayData.tasks.map((task, taskIdx) => (
                      <TaskCard
                        key={task.id}
                        task={task}
                        completed={completedTasks[`${dayData.date}:${task.id}`]}
                        onToggle={() => {
                          const key = `${dayData.date}:${task.id}`;
                          const updated = { ...completedTasks };
                          updated[key] = !updated[key];
                          setCompletedTasks(updated);
                          savePersistentData('completed', updated);
                        }}
                        onDefer={deferTask}
                        dayDate={dayData.date}
                      />
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {activeTab === 'errors' && (
          <div style={{ background: '#fff', borderRadius: '8px', padding: '24px' }}>
            <h2 style={{ fontSize: '20px', marginBottom: '20px' }}>Error Log</h2>
            
            {/* Log Error Form */}
            <div style={{ background: '#f5f5f5', padding: '16px', borderRadius: '8px', marginBottom: '20px' }}>
              <h3 style={{ fontSize: '14px', fontWeight: 600, marginBottom: '12px' }}>Log a Wrong Answer</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                <select id="error-task-type" style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}>
                  <option value="">Select task type</option>
                  <option value="quant">Quant</option>
                  <option value="verbal">Verbal (TC/SE)</option>
                  <option value="rc">RC</option>
                </select>
                <select id="error-mistake-type" style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}>
                  <option value="">Mistake type</option>
                  <option value="silly">Silly / Calc</option>
                  <option value="misread">Misread</option>
                  <option value="setup">Setup Error</option>
                  <option value="concept">Conceptual</option>
                  <option value="time">Time Pressure</option>
                  <option value="vocab">Vocab unknown</option>
                </select>
              </div>
              <textarea
                id="error-question"
                placeholder="Question text or brief description"
                style={{
                  width: '100%',
                  padding: '8px',
                  marginBottom: '12px',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  minHeight: '60px',
                  fontFamily: 'inherit',
                }}
              />
              <button
                onClick={() => {
                  const taskType = document.getElementById('error-task-type').value;
                  const mistakeType = document.getElementById('error-mistake-type').value;
                  const question = document.getElementById('error-question').value;
                  if (taskType && mistakeType && question) {
                    logError(taskType, question, mistakeType, '');
                    document.getElementById('error-question').value = '';
                  }
                }}
                style={{
                  background: '#1976d2',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '4px',
                  padding: '8px 16px',
                  cursor: 'pointer',
                  fontWeight: 600,
                }}
              >
                Log Error
              </button>
            </div>

            {/* Error History */}
            {errorLog.length > 0 && (
              <div>
                <h3 style={{ fontSize: '14px', fontWeight: 600, marginBottom: '12px' }}>Recent Errors ({errorLog.length})</h3>
                {errorLog.slice(-10).reverse().map((err, idx) => (
                  <div key={idx} style={{
                    background: '#f9f9f9',
                    border: '1px solid #eee',
                    borderRadius: '6px',
                    padding: '12px',
                    marginBottom: '8px',
                  }}>
                    <div style={{ display: 'flex', gap: '12px', fontSize: '12px' }}>
                      <span style={{ background: '#e3f2fd', color: '#1976d2', padding: '2px 6px', borderRadius: '3px' }}>
                        {err.taskType.toUpperCase()}
                      </span>
                      <span style={{ background: '#fff3e0', color: '#f57c00', padding: '2px 6px', borderRadius: '3px' }}>
                        {err.mistakeType}
                      </span>
                      <span style={{ color: '#666' }}>
                        {new Date(err.timestamp).toLocaleDateString()}
                      </span>
                    </div>
                    <div style={{ fontSize: '13px', marginTop: '6px', color: '#333' }}>
                      {err.questionText}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'insights' && (
          <div style={{ background: '#fff', borderRadius: '8px', padding: '24px' }}>
            <h2 style={{ fontSize: '20px', marginBottom: '20px' }}>Progress & Insights</h2>
            
            {/* Stats */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '24px' }}>
              <div style={{ background: '#e3f2fd', padding: '16px', borderRadius: '8px' }}>
                <div style={{ fontSize: '12px', color: '#1976d2', fontWeight: 600, marginBottom: '6px' }}>ERRORS LOGGED</div>
                <div style={{ fontSize: '28px', fontWeight: 600, color: '#1a1a1a' }}>{errorLog.length}</div>
              </div>
              <div style={{ background: '#f3e5f5', padding: '16px', borderRadius: '8px' }}>
                <div style={{ fontSize: '12px', color: '#7b1fa2', fontWeight: 600, marginBottom: '6px' }}>TASKS DEFERRED</div>
                <div style={{ fontSize: '28px', fontWeight: 600, color: '#1a1a1a' }}>{taskHistory.length}</div>
              </div>
              <div style={{ background: '#e8f5e9', padding: '16px', borderRadius: '8px' }}>
                <div style={{ fontSize: '12px', color: '#388e3c', fontWeight: 600, marginBottom: '6px' }}>DAYS LOGGED</div>
                <div style={{ fontSize: '28px', fontWeight: 600, color: '#1a1a1a' }}>{dailyLog.length}</div>
              </div>
              <div style={{ background: '#fff3e0', padding: '16px', borderRadius: '8px' }}>
                <div style={{ fontSize: '12px', color: '#f57c00', fontWeight: 600, marginBottom: '6px' }}>AVG COMPLETION</div>
                <div style={{ fontSize: '28px', fontWeight: 600, color: '#1a1a1a' }}>
                  {dailyLog.length > 0 ? (dailyLog.reduce((sum, d) => sum + parseFloat(d.completionRate), 0) / dailyLog.length).toFixed(0) : 0}%
                </div>
              </div>
            </div>

            {/* Error Breakdown */}
            {errorLog.length > 0 && (
              <div style={{ marginBottom: '24px' }}>
                <h3 style={{ fontSize: '14px', fontWeight: 600, marginBottom: '12px' }}>Error Breakdown by Type</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {['quant', 'verbal', 'rc'].map(type => {
                    const count = errorLog.filter(e => e.taskType === type).length;
                    const pct = ((count / errorLog.length) * 100).toFixed(0);
                    return (
                      <div key={type} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <span style={{ width: '80px', fontSize: '12px', fontWeight: 600, textTransform: 'capitalize' }}>{type}</span>
                        <div style={{ flex: 1, height: '8px', background: '#e0e0e0', borderRadius: '4px', overflow: 'hidden' }}>
                          <div style={{
                            height: '100%',
                            width: `${pct}%`,
                            background: type === 'quant' ? '#1976d2' : type === 'verbal' ? '#d32f2f' : '#388e3c',
                          }} />
                        </div>
                        <span style={{ width: '40px', fontSize: '12px', fontWeight: 600 }}>{count}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Deferred Tasks History */}
            {taskHistory.length > 0 && (
              <div>
                <h3 style={{ fontSize: '14px', fontWeight: 600, marginBottom: '12px' }}>Deferred Tasks ({taskHistory.length})</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {taskHistory.slice(-5).reverse().map((hist, idx) => (
                    <div key={idx} style={{
                      background: '#f9f9f9',
                      border: '1px solid #eee',
                      borderRadius: '6px',
                      padding: '12px',
                      fontSize: '12px',
                    }}>
                      <div style={{ color: '#666' }}>
                        {hist.taskName.slice(0, 40)}...
                      </div>
                      <div style={{ fontSize: '11px', color: '#999', marginTop: '4px' }}>
                        {hist.fromDate} → {hist.toDate}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default GREDynamicTimetable;