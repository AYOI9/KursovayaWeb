import { useEffect, useState } from 'react';
import { apiRequest } from '../api';
import { useAuth } from '../context/AuthContext';

export default function ConsultationModal() {
  const { user, consultModalOpen, setConsultModalOpen, consultSubject } = useAuth();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (consultModalOpen) {
      setSuccess('');
      setError('');
      if (user) {
        setName((prev) => prev || user.name || '');
        setPhone((prev) => prev || user.phone || '');
        setEmail((prev) => prev || user.email || '');
      }
    }
  }, [consultModalOpen, user]);

  if (!consultModalOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);
    try {
      await apiRequest('/consultations', {
        method: 'POST',
        body: JSON.stringify({
          name,
          phone,
          email,
          subject: consultSubject || 'Консультация со специалистом',
          message,
          source: 'popup_modal',
        }),
      });
      setSuccess('Заявка успешно отправлена! Наш специалист свяжется с вами в течение 15 минут.');
      setMessage('');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={() => setConsultModalOpen(false)}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="modal-close"
          onClick={() => setConsultModalOpen(false)}
          aria-label="Закрыть"
        >
          ×
        </button>

        <h2 style={{ fontSize: 26, fontWeight: 700, marginBottom: 10 }}>
          Получите ответы на все свои вопросы за 15 минут
        </h2>
        <p style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: 20 }}>
          {consultSubject
            ? `Тема: ${consultSubject}`
            : 'Оставьте контакты — инженер TokarMebel проконсультирует по проектам, срокам и стоимости.'}
        </p>

        {success && <div className="alert-success">{success}</div>}
        {error && <div className="alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-field">
            <label htmlFor="modal-name">Ваше имя *</label>
            <input
              id="modal-name"
              type="text"
              required
              placeholder="Введите ваше имя"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="form-field">
            <label htmlFor="modal-phone">Телефон *</label>
            <input
              id="modal-phone"
              type="tel"
              required
              placeholder="+7 (9XX) XXX-XX-XX"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>
          <div className="form-field">
            <label htmlFor="modal-email">Email (необязательно)</label>
            <input
              id="modal-email"
              type="email"
              placeholder="example@mail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="form-field">
            <label htmlFor="modal-msg">Комментарий</label>
            <textarea
              id="modal-msg"
              rows={3}
              placeholder="Опишите интересующий проект или вопрос"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </div>
          <button type="submit" className="btn-primary" style={{ width: '100%' }} disabled={submitting}>
            {submitting ? 'Отправка...' : 'Заказать консультацию'}
          </button>
        </form>
      </div>
    </div>
  );
}
