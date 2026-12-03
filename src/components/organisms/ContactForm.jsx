'use client'

import useInquiry from '@/lib/useInquiry'
import Link from 'next/link'
import { Button, Input, Textarea } from '../atoms'
import styles from './ContactForm.module.css'

/**
 * Организм: ContactForm
 * Форма обратной связи
 */
export default function ContactForm({ className = '', variant = 'default' }) {
  const { status, handleSubmit } = useInquiry()
  const isSubmitting = status === 'sending'
  const isDetailed = variant === 'detailed'

  if (status === 'success') {
    return (
      <div role="status" className={styles.success}>
        <div className={styles.successIcon}>✓</div>
        <h3>Заявка отправлена!</h3>
        <p>Мы свяжемся с вами в течение 10 минут</p>
      </div>
    )
  }

  return (
    <form className={[styles.form, className].filter(Boolean).join(' ')} onSubmit={handleSubmit}>
      {!isDetailed && <h3 className={styles.title}>Получить бесплатный расчёт</h3>}
      
      <div className={styles.fields}>
        {isDetailed ? (
          <>
            <div className={styles.fieldGroup}>
              <label className={styles.label}>Ваше имя</label>
              <Input name="name" maxLength={100} placeholder="Имя" required />
            </div>
            <div className={styles.fieldGroup}>
              <label className={styles.label}>Компания</label>
              <Input name="company" maxLength={200} placeholder="Название компании" />
            </div>
            <div className={styles.fieldGroup}>
              <label className={styles.label}>Телефон *</label>
              <Input name="phone" maxLength={32} type="tel" placeholder="+7 (999) 999-99-99" required />
            </div>
            <div className={styles.fieldGroup}>
              <label className={styles.label}>Email</label>
              <Input name="email" maxLength={254} type="email" placeholder="info@company.ru" />
            </div>
            <div className={styles.fieldGroup}>
              <label className={styles.label}>Расскажите о вашем объекте</label>
              <Textarea name="message" maxLength={4000} placeholder="Тип объекта, площадь, количество персонала..." rows={4} />
            </div>
          </>
        ) : (
          <>
            <Input name="name" maxLength={100} placeholder="Ваше имя" required />
            <Input name="phone" maxLength={32} type="tel" placeholder="Телефон" required />
            <Input name="email" maxLength={254} type="email" placeholder="Email" />
            <Textarea name="message" maxLength={4000} placeholder="Опишите вашу задачу" />
          </>
        )}
      </div>

      {isDetailed && (
        <label className={styles.checkbox}>
          <input type="checkbox" required />
          <span>
            Я согласен с <Link href="/privacy-policy" className={styles.checkboxLink}>Политикой обработки персональных данных</Link>
          </span>
        </label>
      )}
      
      {status === 'error' && <p role="alert">Проверьте телефон и попробуйте отправить заявку ещё раз.</p>}
      <Button 
        type="submit" 
        variant="secondary"
        className={isDetailed ? styles.submitButton : ''}
        fullWidth 
        disabled={isSubmitting}
      >
        {isSubmitting ? 'Отправка...' : isDetailed ? 'Получить расчёт' : 'Отправить заявку'}
      </Button>
      
    </form>
  )
}
