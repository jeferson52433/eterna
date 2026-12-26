import React from 'react';
import { useLocale } from '../context/LocaleContext';

function DraftBanner({ label }: { label: string }) {
  return (
    <div className="mb-8 border border-[#D4AF7A]/40 bg-[#1A100F] px-4 py-3 text-xs leading-relaxed text-[#E8DFD3]">
      {label}
    </div>
  );
}

export function PrivacyPage() {
  const { t, locale } = useLocale();

  const sections =
    locale === 'es'
      ? [
          {
            heading: '1. Datos mínimos y privacidad por diseño',
            body: 'ETERNA no tiene perfiles públicos, seguidores ni muros sociales. Solo guardamos la información necesaria para gestionar tu cuenta privada, tu historial de pedidos y los regalos digitales que decides crear.',
          },
          {
            heading: '2. Enlaces privados con acceso exclusivo',
            body: 'Cada regalo se protege mediante un enlace único e impredecible. Solo quien posee la dirección exacta puede abrir ese regalo; nadie puede explorar ni consultar los regalos o pedidos de otras personas.',
          },
          {
            heading: '3. Fotografías, cartas y recuerdos personales',
            body: 'Las fotografías, notas de voz o vídeos que eliges durante la personalización se revisan en tu propio dispositivo para la vista previa. Tus cartas y dedicatorias solo se muestran a la persona con el enlace privado del regalo.',
          },
          {
            heading: '4. Control total, desactivación y borrado',
            body: 'Puedes desactivar o eliminar permanentemente cualquier regalo desde tu panel en cualquier momento. Una vez eliminado, el enlace deja de estar disponible de inmediato.',
          },
          {
            heading: '5. Derechos de privacidad y contacto',
            body: 'Para solicitar acceso, rectificación o eliminación de tu cuenta y tus datos, puedes escribir a hola@eterna.gift (correo provisional que debe sustituirse por el correo oficial antes del lanzamiento).',
          },
        ]
      : locale === 'de'
        ? [
            {
              heading: '1. Datenminimierung & Datenschutz ab Werk',
              body: 'ETERNA besitzt keine öffentlichen Profile, Follower oder sozialen Feeds. Wir speichern nur die Angaben, die für dein privates Konto, deine Bestellungen und deine erstellten Geschenke erforderlich sind.',
            },
            {
              heading: '2. Private, nicht erratbare Geschenklinks',
              body: 'Jedes Geschenk wird über einen einzigartigen, unvorhersehbaren Link geschützt. Nur Personen mit der genauen Adresse können das Geschenk öffnen; fremde Bestellungen oder Geschenke sind nicht einsehbar.',
            },
            {
              heading: '3. Fotos, Briefe und persönliche Erinnerungen',
              body: 'Ausgewählte Fotos, Sprachnachrichten und Videos werden in der Vorschau lokal auf deinem Gerät geprüft. Deine Widmungen und Briefe sind nur über den privaten Geschenklink zugänglich.',
            },
            {
              heading: '4. Volle Kontrolle und Löschung',
              body: 'Du kannst jedes Geschenk jederzeit in deinem Dashboard deaktivieren oder endgültig löschen. Danach ist der Link sofort nicht mehr erreichbar.',
            },
            {
              heading: '5. Datenschutzrechte & Kontakt',
              body: 'Für Auskunfts-, Berichtigungs- oder Löschanfragen wende dich an hola@eterna.gift (Platzhalteradresse, vor dem Start durch die offizielle E-Mail zu ersetzen).',
            },
          ]
        : [
            {
              heading: '1. Minimal Data & Private by Design',
              body: 'ETERNA has no public user profiles, followers, or social feeds. We keep only the details needed to manage your private account, your order records, and the digital gifts you create.',
            },
            {
              heading: '2. Exclusive Private Gift Links',
              body: 'Every gift is protected behind a unique, unpredictable link. Only someone holding the exact address can view that gift; nobody can browse or access another person’s orders or gifts.',
            },
            {
              heading: '3. Photos, Letters & Personal Memories',
              body: 'Photos, voice notes, and videos chosen while designing are validated on your device for preview. Your written dedications and letters are only shown through your private gift link.',
            },
            {
              heading: '4. Full Control & Permanent Deletion',
              body: 'You may deactivate or permanently delete any gift from your private dashboard at any time. Once deleted, the link becomes inaccessible immediately.',
            },
            {
              heading: '5. Privacy Requests & Contact',
              body: 'To request access, correction, or deletion of your account data, contact hola@eterna.gift (placeholder address to be replaced with your official email prior to public launch).',
            },
          ];

  return (
    <div className="mx-auto max-w-3xl px-5 py-16 sm:px-8 sm:py-24">
      <DraftBanner label={t.legal.draftNotice} />
      <p className="text-xs text-[#D4AF7A]">{t.legal.privacyUpdated}</p>
      <h1 className="mt-3 font-serif text-4xl font-normal text-[#F5EFE8] sm:text-5xl">
        {t.legal.privacyTitle}
      </h1>
      <div className="mt-10 space-y-8 border-t border-[#F5EFE8]/12 pt-10">
        {sections.map((s) => (
          <section key={s.heading}>
            <h2 className="font-serif text-2xl font-normal text-[#F5EFE8]">{s.heading}</h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#C4B3A8]">{s.body}</p>
          </section>
        ))}
      </div>
    </div>
  );
}

export function TermsPage() {
  const { t, locale } = useLocale();

  const sections =
    locale === 'es'
      ? [
          {
            heading: '1. Servicio exclusivamente digital',
            body: 'ETERNA ofrece regalos florales digitales personalizados entregados mediante un enlace privado. No vendemos ni enviamos flores físicas.',
          },
          {
            heading: '2. Pagos seguros con Stripe',
            body: 'Los pagos se procesan de forma segura a través de Stripe Checkout. Tu enlace privado solo se activa cuando Stripe confirma el pago.',
          },
          {
            heading: '3. Precios',
            body: 'Las tarifas vigentes (Essential 3,99 €, Premium 7,99 €, Ultimate 12,99 €) se muestran en euros antes de confirmar el pago.',
          },
          {
            heading: '4. Contenido de los regalos',
            body: 'Quien envía un regalo es responsable de que sus dedicatorias, cartas y archivos adjuntos sean respetuosos, lícitos y de su titularidad o con permiso de uso.',
          },
          {
            heading: '5. Disponibilidad y cancelación',
            body: 'Puedes desactivar o borrar tus regalos en cualquier momento desde tu panel personal.',
          },
        ]
      : locale === 'de'
        ? [
            {
              heading: '1. Rein digitales Angebot',
              body: 'ETERNA bietet personalisierte digitale Blumengeschenke über einen privaten Link an. Es werden keine physischen Blumen verkauft oder versendet.',
            },
            {
              heading: '2. Sichere Zahlung über Stripe',
              body: 'Zahlungen werden sicher über Stripe Checkout abgewickelt. Dein privater Link wird erst aktiviert, sobald Stripe die Zahlung bestätigt.',
            },
            {
              heading: '3. Preise',
              body: 'Die gültigen Preise (Essential 3,99 €, Premium 7,99 €, Ultimate 12,99 €) werden vor Abschluss der Zahlung in Euro angezeigt.',
            },
            {
              heading: '4. Inhalte der Geschenke',
              body: 'Absender sind dafür verantwortlich, dass persönliche Widmungen, Briefe und Dateien respektvoll und rechtmäßig sind.',
            },
            {
              heading: '5. Verfügbarkeit & Löschung',
              body: 'Du kannst deine erstellten Geschenke jederzeit in deinem persönlichen Bereich deaktivieren oder löschen.',
            },
          ]
        : [
            {
              heading: '1. Digital-Only Product',
              body: 'ETERNA provides personalized digital floral gifts delivered through a private web link. We do not sell, arrange, or ship physical flowers.',
            },
            {
              heading: '2. Secure Stripe Payments',
              body: 'Payments are processed securely through Stripe Checkout. Your private gift link activates only after Stripe confirms the payment.',
            },
            {
              heading: '3. Pricing',
              body: 'Current edition prices (Essential €3.99, Premium €7.99, Ultimate €12.99) are displayed in euros before you confirm payment.',
            },
            {
              heading: '4. Gift Content',
              body: 'Senders are responsible for ensuring personal dedications, letters, and attachments are respectful, lawful, and owned by or licensed to them.',
            },
            {
              heading: '5. Availability & Removal',
              body: 'You may deactivate or permanently delete your gifts at any time from your private dashboard.',
            },
          ];

  return (
    <div className="mx-auto max-w-3xl px-5 py-16 sm:px-8 sm:py-24">
      <DraftBanner label={t.legal.draftNotice} />
      <p className="text-xs text-[#D4AF7A]">{t.legal.termsUpdated}</p>
      <h1 className="mt-3 font-serif text-4xl font-normal text-[#F5EFE8] sm:text-5xl">
        {t.legal.termsTitle}
      </h1>
      <div className="mt-10 space-y-8 border-t border-[#F5EFE8]/12 pt-10">
        {sections.map((s) => (
          <section key={s.heading}>
            <h2 className="font-serif text-2xl font-normal text-[#F5EFE8]">{s.heading}</h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#C4B3A8]">{s.body}</p>
          </section>
        ))}
      </div>
    </div>
  );
}

export function LegalNoticePage() {
  const { t, locale } = useLocale();

  const sections =
    locale === 'es'
      ? [
          {
            heading: '1. Titular del servicio',
            body: 'Nombre o razón social: [Pendiente de completar antes del lanzamiento]. NIF / CIF: [Pendiente]. Domicilio fiscal: [Pendiente].',
          },
          {
            heading: '2. Contacto oficial',
            body: 'Correo electrónico de atención al cliente: hola@eterna.gift (sustituir por el correo definitivo del titular antes de publicar).',
          },
          {
            heading: '3. Propiedad intelectual',
            body: 'La marca ETERNA, el diseño visual, las composiciones y los textos del sitio pertenecen a su titular. Los mensajes y dedicatorias creados por cada persona siguen perteneciendo a su autor.',
          },
          {
            heading: '4. Nota sobre este borrador',
            body: 'Este documento es un borrador informativo y debe ser revisado y completado por un profesional legal según el país desde el que opere ETERNA (por ejemplo, LSSI-CE en España o Impressum en Alemania).',
          },
        ]
      : locale === 'de'
        ? [
            {
              heading: '1. Verantwortlicher Anbieter (Impressum)',
              body: 'Name / Firma: [Vor dem Start auszufüllen]. USt-IdNr.: [Ausstehend]. Ladungsfähige Anschrift: [Ausstehend].',
            },
            {
              heading: '2. Kontakt',
              body: 'E-Mail für Support und rechtliche Hinweise: hola@eterna.gift (vor dem öffentlichen Start durch die offizielle Adresse zu ersetzen).',
            },
            {
              heading: '3. Urheberrecht',
              body: 'Marke ETERNA, Gestaltung, Bildmaterial und Texte dieser Website unterliegen dem Urheberrecht. Persönliche Texte der Absender verbleiben im Eigentum ihrer Verfasser.',
            },
            {
              heading: '4. Hinweis zu diesem Entwurf',
              body: 'Dieser Text ist ein Entwurf und muss vor der Veröffentlichung anwaltlich geprüft sowie an die geltenden Pflichtangaben (z. B. § 5 DDG / Impressumspflicht) angepasst werden.',
            },
          ]
        : [
            {
              heading: '1. Service Operator',
              body: 'Legal entity / Owner name: [To be completed before launch]. Tax / Registration ID: [Pending]. Registered business address: [Pending].',
            },
            {
              heading: '2. Official Contact',
              body: 'Customer support & legal inquiries: hola@eterna.gift (replace with your official operator email before public release).',
            },
            {
              heading: '3. Intellectual Property',
              body: 'The ETERNA brand, visual design, curated imagery, and interface copy belong to the operator. Personal letters and dedications created by senders remain owned by their authors.',
            },
            {
              heading: '4. Draft Review Notice',
              body: 'This Legal Notice is a working draft and must be completed and reviewed by qualified legal counsel in the operating jurisdiction (for example, LSSI-CE in Spain or Impressum rules in Germany).',
            },
          ];

  return (
    <div className="mx-auto max-w-3xl px-5 py-16 sm:px-8 sm:py-24">
      <DraftBanner label={t.legal.draftNotice} />
      <p className="text-xs text-[#D4AF7A]">{t.legal.legalNoticeUpdated}</p>
      <h1 className="mt-3 font-serif text-4xl font-normal text-[#F5EFE8] sm:text-5xl">
        {t.legal.legalNoticeTitle}
      </h1>
      <div className="mt-10 space-y-8 border-t border-[#F5EFE8]/12 pt-10">
        {sections.map((s) => (
          <section key={s.heading}>
            <h2 className="font-serif text-2xl font-normal text-[#F5EFE8]">{s.heading}</h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#C4B3A8]">{s.body}</p>
          </section>
        ))}
      </div>
    </div>
  );
}

export function RefundsPage() {
  const { t, locale } = useLocale();

  const sections =
    locale === 'es'
      ? [
          {
            heading: '1. Naturaleza digital personalizada',
            body: 'Los regalos de ETERNA son productos digitales personalizados que se activan al instante mediante un enlace privado. No hay envíos físicos.',
          },
          {
            heading: '2. Derecho de desistimiento (UE / España / Alemania)',
            body: 'Para contenidos digitales personalizados suministrados al instante tras el pago, el consumidor acepta expresamente el inicio inmediato de la ejecución y la pérdida del derecho de desistimiento de 14 días, conforme a la normativa europea de consumo.',
          },
          {
            heading: '4. Incidencias técnicas y soporte',
            body: 'Si un enlace no funcionara por un fallo técnico atribuible a ETERNA y no pudiéramos resolverlo en un plazo razonable, revisaremos la devolución completa del pedido escribiendo a hola@eterna.gift.',
          },
        ]
      : locale === 'de'
        ? [
            {
              heading: '1. Personalisierte digitale Inhalte',
              body: 'ETERNA-Geschenke sind personalisierte digitale Inhalte, die sofort über einen privaten Link bereitgestellt werden. Es erfolgt kein physischer Versand.',
            },
            {
              heading: '2. Widerrufsrecht (EU / Deutschland)',
              body: 'Für sofort bereitgestellte digitale Inhalte gilt nach ausdrücklicher Zustimmung des Kunden das Erlöschen des 14-tägigen Widerrufsrechts gemäß § 356 Abs. 5 BGB.',
            },
            {
              heading: '4. Technische Probleme',
              body: 'Sollte ein Geschenklink aufgrund eines technischen Fehlers unsererseits nicht funktionieren und nicht behoben werden können, prüfen wir eine vollständige Rückerstattung über hola@eterna.gift.',
            },
          ]
        : [
            {
              heading: '1. Personalized Digital Product',
              body: 'ETERNA gifts are personalized digital experiences delivered instantly via a private link. No physical items are shipped.',
            },
            {
              heading: '2. EU Withdrawal Notice',
              body: 'For instant personalized digital delivery, customers expressly consent to immediate execution and acknowledge waiver of the 14-day statutory withdrawal period under EU consumer law.',
            },
            {
              heading: '4. Technical Faults',
              body: 'If a paid gift fails to open due to a technical issue on our side that cannot be resolved promptly, please contact hola@eterna.gift to request a full refund review.',
            },
          ];

  return (
    <div className="mx-auto max-w-3xl px-5 py-16 sm:px-8 sm:py-24">
      <DraftBanner label={t.legal.draftNotice} />
      <p className="text-xs text-[#D4AF7A]">{t.legal.refundsUpdated}</p>
      <h1 className="mt-3 font-serif text-4xl font-normal text-[#F5EFE8] sm:text-5xl">
        {t.legal.refundsTitle}
      </h1>
      <div className="mt-10 space-y-8 border-t border-[#F5EFE8]/12 pt-10">
        {sections.map((s) => (
          <section key={s.heading}>
            <h2 className="font-serif text-2xl font-normal text-[#F5EFE8]">{s.heading}</h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#C4B3A8]">{s.body}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
