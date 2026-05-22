"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Mail, Send } from "lucide-react";

export default function RequestForm() {
  const params = useSearchParams();
  const initialProduct = params.get("product") || "";
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({
    name: "",
    company: "",
    contact: "",
    products: initialProduct,
    comment: "",
  });

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function submit(event) {
    event.preventDefault();
    const requests = JSON.parse(localStorage.getItem("itSupplyRequests") || "[]");
    requests.push({ ...form, createdAt: new Date().toISOString() });
    localStorage.setItem("itSupplyRequests", JSON.stringify(requests));
    setSent(true);
  }

  const mailBody = encodeURIComponent(
    `Имя: ${form.name}\nКомпания: ${form.company}\nКонтакт: ${form.contact}\nТовары: ${form.products}\nКомментарий: ${form.comment}`,
  );

  return (
    <form className="card card-body" onSubmit={submit}>
      {sent ? <div className="pill">Заявка сохранена в демо-хранилище браузера</div> : null}
      <div className="form-grid">
        <label>
          <span className="small muted">Имя</span>
          <input className="input" required value={form.name} onChange={(event) => update("name", event.target.value)} />
        </label>
        <label>
          <span className="small muted">Компания</span>
          <input className="input" value={form.company} onChange={(event) => update("company", event.target.value)} />
        </label>
        <label className="wide">
          <span className="small muted">Контакт</span>
          <input className="input" required placeholder="Email, телефон или Telegram" value={form.contact} onChange={(event) => update("contact", event.target.value)} />
        </label>
        <label className="wide">
          <span className="small muted">Товар или список товаров</span>
          <textarea className="textarea" required value={form.products} onChange={(event) => update("products", event.target.value)} />
        </label>
        <label className="wide">
          <span className="small muted">Комментарий</span>
          <textarea className="textarea" value={form.comment} onChange={(event) => update("comment", event.target.value)} />
        </label>
      </div>
      <div className="actions">
        <button className="button primary" type="submit">
          <Send size={16} aria-hidden="true" />
          Сохранить заявку
        </button>
        <a className="button" href={`mailto:sales@example.com?subject=Запрос поставки IT-оборудования&body=${mailBody}`}>
          <Mail size={16} aria-hidden="true" />
          Отправить email
        </a>
      </div>
    </form>
  );
}
