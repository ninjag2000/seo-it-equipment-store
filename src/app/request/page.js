import { Suspense } from "react";
import Breadcrumbs from "@/components/Breadcrumbs";
import RequestForm from "@/components/RequestForm";
import { absoluteUrl } from "@/lib/catalog";

export const metadata = {
  title: "Запросить поставку IT-оборудования",
  description: "Форма заявки на поставку серверов, GPU, UPS, блоков питания, сетевого оборудования и комплектующих под заказ.",
  alternates: { canonical: absoluteUrl("/request") },
};

export default function RequestPage() {
  const breadcrumbItems = [{ name: "Главная", url: "/" }, { name: "Заявка", url: "/request" }];

  return (
    <>
      <section className="page-head">
        <div className="container">
          <Breadcrumbs items={breadcrumbItems} />
          <h1>Запросить цену и поставку</h1>
          <p className="lead">Укажите товар или список позиций. В MVP заявка сохраняется в браузере и может быть отправлена через email-ссылку.</p>
        </div>
      </section>
      <section className="section">
        <div className="container split">
          <Suspense fallback={<div className="card card-body">Загрузка формы...</div>}>
            <RequestForm />
          </Suspense>
          <aside className="card card-body">
            <h2>Что указать</h2>
            <p className="muted">Модель, требуемое количество, регион поставки, желаемый срок, допустимость аналогов и требования к документам.</p>
            <div className="spec-list">
              <div className="spec"><strong>Цена</strong><span>по запросу</span></div>
              <div className="spec"><strong>Регион</strong><span>РФ / РБ</span></div>
              <div className="spec"><strong>Формат</strong><span>B2B-закупка</span></div>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
