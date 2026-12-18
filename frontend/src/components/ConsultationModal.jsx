import { useEffect, useState } from 'react';
import { apiRequest } from '../api';
import { useAuth } from '../context/AuthContext';

export default function ConsultationModal() {
  const { user, consultModalOpen, setConsultModalOpen, consultSubject } = useAuth();
  const [form, setForm] = useState({ name: '', phone: '', email: '', message: '' });
  const [msg, setMsg] = useState({ type: '', text: '' });

  useEffect(() => {
    if (!consultModalOpen) return;
    setMsg({ type: '', text: '' });
    if (user) {
      setForm((p) => ({ ...p, name: p.name || user.name || '', phone: p.phone || user.phone || '', email: p.email || user.email || '' }));
    }
  }, [consultModalOpen, user]);

  if (!consultModalOpen) return null;

  const setField = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await apiRequest('/consultations', {
        method: 'POST',
        body: JSON.stringify({ ...form, subject: consultSubject || 'Консультация со специалистом', source: 'popup_modal' }),
      });
      setMsg({ type: 'success', text: 'Заявка отправлена! Специалист свяжется с вами в течение 15 минут.' });
      setForm((p) => ({ ...p, message: '' }));
    } catch (err) {
      setMsg({ type: 'error', text: err.message });
    }
  };

  return (
    <div className="modal-backdrop" onClick={() => setConsultModalOpen(false)}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="modal-close" onClick={() => setConsultModalOpen(false)}>×</button>
        <h2 style={{ fontSize: 26, fontWeight: 700, marginBottom: 10 }}>
          Получите ответы на все свои вопросы за 15 минут
        </h2>
        <p style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: 20 }}>
          {consultSubject ? `Тема: ${consultSubject}` : 'Оставьте контакты — проконсультируем по проектам и стоимости.'}
        </p>

        {msg.text && <div className={msg.type === 'success' ? 'alert-success' : 'alert-error'}>{msg.text}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-field">
            <label>Ваше имя *</label>
            <input type="text" required placeholder="Введите ваше имя" value={form.name} onChange={setField('name')} />
          </div>
          <div className="form-field">
            <label>Телефон *</label>
            <input type="tel" required placeholder="+7 (9XX) XXX-XX-XX" value={form.phone} onChange={setField('phone')} />
          </div>
          <div className="form-field">
            <label>Email</label>
            <input type="email" placeholder="example@mail.com" value={form.email} onChange={setField('email')} />
          </div>
          <div className="form-field">
            <label>Комментарий</label>
            <textarea rows={3} placeholder="Ваш вопрос" value={form.message} onChange={setField('message')} />
          </div>
          <button type="submit" className="btn-primary" style={{ width: '100%' }}>Заказать консультацию</button>
        </form>
      </div>
    </div>
  );
}
