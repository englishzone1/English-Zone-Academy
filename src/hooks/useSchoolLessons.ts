import { useEffect, useState } from 'react';
import { schoolLessonsService, SLConfig } from '../services/schoolLessonsService';

// إعدادات المناهج الدراسية كما حفظتها الإدارة (قراءة واحدة مشتركة)
export const useSchoolLessons = () => {
  const [config, setConfig] = useState<SLConfig | null>(null);
  useEffect(() => {
    let alive = true;
    schoolLessonsService.getConfig().then((c) => alive && setConfig(c));
    return () => {
      alive = false;
    };
  }, []);
  const active = (config?.curricula || []).filter((c) => c.active && c.grades.length > 0);
  return { config, active, ready: !!config };
};
