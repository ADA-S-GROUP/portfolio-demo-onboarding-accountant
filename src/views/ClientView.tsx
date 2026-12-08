import { useState, type ReactNode } from 'react'
import { logoUrl } from '../cabinets'
import { effective } from '../demo/derive'
import { useCabinet, useDemo } from '../demo/context'
import {
  SECTEURS,
  daysUntil,
  expiresSoon,
  firstOfNextMonth,
  formatDateFr,
  formatEuro,
  formatSlotFr,
  monthlyFee,
  nextSlots,
  secteurLabel,
} from '../demo/rules'
import { LAST_STEP, STEPS } from '../demo/steps'
import type { DocKey, RegimeTva } from '../demo/types'

const REGIMES: { id: RegimeTva; label: string }[] = [
  { id: 'franchise', label: 'Franchise en base de TVA' },
  { id: 'reel_simplifie', label: 'Réel simplifié' },
  { id: 'reel_normal', label: 'Réel normal' },
]

const DOCS: { key: DocKey; label: string; file: string; hint: string }[] = [
  { key: 'identite', label: "Pièce d'identité du dirigeant", file: 'carte-identite.pdf · 1,2 Mo', hint: "Carte d'identité ou passeport en cours de validité" },
  { key: 'rib', label: 'RIB professionnel', file: 'rib.pdf · 180 Ko', hint: 'Pour le prélèvement des honoraires' },
  { key: 'domicile', label: 'Justificatif de domicile', file: 'justificatif-domicile.pdf · 420 Ko', hint: 'De moins de 3 mois' },
]

function Field({ label, id, hint, children }: { label: string; id: string; hint?: string; children: ReactNode }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {children}
      {hint && <p className="field-hint">{hint}</p>}
    </div>
  )
}

export function ClientView() {
  const { state, dispatch } = useDemo()
  const { step, values } = state
  const eff = effective(state)
  const cab = useCabinet()
  const logo = logoUrl(cab)
  const isLast = step === LAST_STEP

  const canContinue = step === 3 ? eff.signed : step === 4 ? Boolean(eff.creneau) : true
  const continueLabel = step === 0 ? 'Commencer' : step === LAST_STEP - 1 ? 'Terminer' : 'Continuer'

  return (
    <div className="portal">
      <header className="portal-head">
        {logo ? (
          <img className="portal-logo-img" src={logo} alt={cab.nom} />
        ) : (
          <div className="portal-logo" aria-hidden="true">
            {cab.initiale}
          </div>
        )}
        <div>
          <p className="portal-name">{logo ? 'Espace client' : cab.nom}</p>
          <p className="portal-sub">{logo ? 'Votre arrivée au cabinet' : 'Espace client · Votre arrivée au cabinet'}</p>
        </div>
        <p className="portal-user">
          {values.prenom} {values.nom}
        </p>
      </header>

      <div className="portal-body">
        <nav className="stepper" aria-label="Avancement de votre dossier">
          <ol>
            {STEPS.map((s, i) => {
              const status = i < step ? 'done' : i === step ? 'current' : 'todo'
              return (
                <li key={s.id} className={`stepper-item is-${status}`} aria-current={status === 'current' ? 'step' : undefined}>
                  {i < step ? (
                    <button type="button" className="stepper-link" onClick={() => dispatch({ type: 'goto', step: i })}>
                      <span className="stepper-mark">✓</span>
                      {s.short}
                    </button>
                  ) : (
                    <span className="stepper-link">
                      <span className="stepper-mark">{i + 1}</span>
                      {s.short}
                    </span>
                  )}
                </li>
              )
            })}
          </ol>
          <div className="contact-card">
            <p className="contact-title">Votre interlocuteur</p>
            <p className="contact-name">{cab.collaborateur.nom}</p>
            <p className="contact-role">{cab.collaborateur.role} · {cab.nom}</p>
          </div>
        </nav>

        <section className="card" aria-labelledby="page-title">
          <h1 id="page-title">{step === 0 ? `Bonjour ${values.prenom}, bienvenue.` : STEPS[step].title}</h1>
          {step === 0 && <WelcomePage />}
          {step === 1 && <CompanyPage />}
          {step === 2 && <DocumentsPage />}
          {step === 3 && <EngagementPage />}
          {step === 4 && <AppointmentPage />}
          {step === 5 && <ToolsPage />}
          {step === 6 && <DonePage />}

          {!isLast && (
            <div className="card-actions">
              {step > 0 ? (
                <button type="button" className="btn btn-ghost" onClick={() => dispatch({ type: 'prev' })}>
                  Retour
                </button>
              ) : (
                <span />
              )}
              <button type="button" className="btn btn-primary" disabled={!canContinue} onClick={() => dispatch({ type: 'next' })}>
                {continueLabel}
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

function WelcomePage() {
  const cab = useCabinet()
  return (
    <>
      <p className="lead">
        Nous sommes ravis de commencer à travailler avec vous. Cet espace rassemble tout ce qu'il faut pour démarrer, en une dizaine de minutes.
      </p>
      <ol className="plan">
        <li>
          <strong>Votre société</strong>
          <span>Quelques informations pour préparer votre dossier</span>
        </li>
        <li>
          <strong>Vos documents</strong>
          <span>Déposés dans un espace sécurisé, plus d'envoi par mail</span>
        </li>
        <li>
          <strong>Votre lettre de mission</strong>
          <span>Déjà préparée, à signer en ligne</span>
        </li>
        <li>
          <strong>Un rendez-vous</strong>
          <span>Avec {cab.collaborateur.nom} et {cab.expert.nom}</span>
        </li>
      </ol>
      <p className="callout">Gardez votre pièce d'identité et votre RIB à portée de main : nous en aurons besoin à l'étape 3.</p>
    </>
  )
}

function CompanyPage() {
  const { state, dispatch } = useDemo()
  const v = state.values
  const patch = (p: Partial<typeof v>) => dispatch({ type: 'patch', patch: p })

  return (
    <>
      <p className="lead">Ces informations préparent votre dossier : vous ne les saisirez qu'une fois.</p>
      <div className="grid-2">
        <Field label="Nom de la société" id="societe">
          <input id="societe" value={v.societe} onChange={(e) => patch({ societe: e.target.value })} />
        </Field>
        <Field label="SIREN" id="siren">
          <input id="siren" inputMode="numeric" value={v.siren} onChange={(e) => patch({ siren: e.target.value })} />
        </Field>
        <Field label="Forme juridique" id="forme">
          <select id="forme" value={v.formeJuridique} onChange={(e) => patch({ formeJuridique: e.target.value })}>
            {['SASU', 'SAS', 'EURL', 'SARL', 'Micro-entreprise'].map((f) => (
              <option key={f}>{f}</option>
            ))}
          </select>
        </Field>
        <Field label="Secteur d'activité" id="secteur">
          <select id="secteur" value={v.secteur} onChange={(e) => patch({ secteur: e.target.value as typeof v.secteur })}>
            {SECTEURS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Votre activité en une phrase" id="activite">
          <input id="activite" value={v.activite} onChange={(e) => patch({ activite: e.target.value })} />
        </Field>
        <Field label="Régime de TVA" id="tva">
          <select id="tva" value={v.regimeTva} onChange={(e) => patch({ regimeTva: e.target.value as RegimeTva })}>
            {REGIMES.map((r) => (
              <option key={r.id} value={r.id}>
                {r.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Nombre de salariés" id="salaries">
          <input id="salaries" type="number" min={0} value={v.nbSalaries} onChange={(e) => patch({ nbSalaries: Math.max(0, Number(e.target.value) || 0) })} />
        </Field>
        <div className="field field-check">
          <label className="check">
            <input type="checkbox" checked={v.paie} onChange={(e) => patch({ paie: e.target.checked })} />
            <span>Je souhaite confier ma paie au cabinet</span>
          </label>
        </div>
      </div>

      <fieldset className="questions">
        <legend>Deux questions pour adapter notre accompagnement</legend>
        <label className="check">
          <input type="checkbox" checked={v.activiteARisque} onChange={(e) => patch({ activiteARisque: e.target.checked })} />
          <span>Mon activité implique des encaissements importants en espèces</span>
        </label>
        <label className="check">
          <input type="checkbox" checked={v.investissements} onChange={(e) => patch({ investissements: e.target.checked })} />
          <span>Je détiens des investissements personnels ou professionnels (crypto-actifs, immobilier locatif…)</span>
        </label>
        <p className="field-hint">Ces réponses nous servent à vous conseiller correctement et à respecter nos obligations de vigilance.</p>
      </fieldset>
    </>
  )
}

function DocumentsPage() {
  const { state, dispatch } = useDemo()
  const eff = effective(state)
  const { values, today } = state
  const days = daysUntil(values.identiteExpireLe, today)
  const soon = expiresSoon(values.identiteExpireLe, today)

  return (
    <>
      <p className="lead">Déposez vos pièces directement ici. Elles sont rangées dans un dossier sécurisé à votre nom, chez le cabinet.</p>
      <ul className="docs">
        {DOCS.map((d) => {
          const done = eff.docs[d.key]
          return (
            <li key={d.key} className={done ? 'doc is-done' : 'doc'}>
              <div>
                <p className="doc-label">{d.label}</p>
                <p className="doc-hint">{done ? d.file : d.hint}</p>
              </div>
              {done ? (
                <span className="doc-ok">✓ Reçu</span>
              ) : (
                <button type="button" className="btn btn-outline" onClick={() => dispatch({ type: 'upload', doc: d.key })}>
                  Ajouter un fichier
                </button>
              )}
            </li>
          )
        })}
      </ul>

      <div className="field expiry">
        <label htmlFor="expire">Date de fin de validité de la pièce d'identité</label>
        <input id="expire" type="date" value={values.identiteExpireLe} onChange={(e) => dispatch({ type: 'patch', patch: { identiteExpireLe: e.target.value } })} />
        <p className={soon ? 'callout is-warn' : 'callout'}>
          {days < 0
            ? "Cette pièce est expirée : merci d'en déposer une en cours de validité."
            : soon
              ? `Elle expire dans ${days} jours : nous vous le rappellerons à temps pour la renouveler.`
              : `Elle est valable encore ${days} jours. Nous vous préviendrons avant son expiration.`}
        </p>
      </div>
      <p className="field-hint">Démonstration : aucun fichier n'est réellement envoyé.</p>
    </>
  )
}

function EngagementPage() {
  const cab = useCabinet()
  const { state, dispatch } = useDemo()
  const { values, today } = state
  const eff = effective(state)
  const [accepted, setAccepted] = useState(false)
  const fee = monthlyFee(values)
  const start = formatDateFr(firstOfNextMonth(today))
  const who = `${values.prenom} ${values.nom}`

  return (
    <>
      <p className="lead">Votre lettre est déjà préparée avec vos informations. Relisez-la, puis signez en ligne.</p>
      <article className="letter" aria-label="Lettre de mission">
        <h2>Lettre de mission</h2>
        <p className="letter-sub">Mission de présentation des comptes annuels</p>
        <p>
          Entre <mark>{cab.nom}</mark>, représenté par <mark>{cab.expert.nom}</mark>, expert-comptable, et <mark>{values.societe}</mark> ({values.formeJuridique}, SIREN <mark>{values.siren}</mark>), représentée
          par <mark>{who}</mark>.
        </p>
        <p>
          <strong>Article 1 — Objet.</strong> Le cabinet assure la tenue et la présentation des comptes de la société, ainsi que ses déclarations de TVA
          ({REGIMES.find((r) => r.id === values.regimeTva)?.label.toLowerCase()}).
          {values.paie && values.nbSalaries > 0 && (
            <>
              {' '}
              Il établit en outre les bulletins de paie de <mark>{values.nbSalaries} salarié{values.nbSalaries > 1 ? 's' : ''}</mark>.
            </>
          )}
        </p>
        <p>
          <strong>Article 2 — Honoraires.</strong> <mark>{formatEuro(fee)} HT par mois</mark>, selon le secteur « {secteurLabel(values.secteur)} »
          {values.paie && values.nbSalaries > 0 ? ' et la gestion de la paie' : ''}.
        </p>
        <p>
          <strong>Article 3 — Démarrage.</strong> La mission débute le <mark>{start}</mark>.
        </p>
      </article>

      {eff.signed ? (
        <div className="signed" role="status">
          <p>
            ✓ Signée électroniquement par <strong>{values.signataire}</strong>
          </p>
          <p className="field-hint">Réf. SIG-{today.replace(/-/g, '')}-0042 · simulation</p>
        </div>
      ) : (
        <div className="sign-box">
          <label className="check">
            <input type="checkbox" checked={accepted} onChange={(e) => setAccepted(e.target.checked)} />
            <span>J'ai lu la lettre de mission et j'en accepte les termes</span>
          </label>
          <Field label="Nom du signataire" id="signataire">
            <input id="signataire" value={values.signataire} onChange={(e) => dispatch({ type: 'patch', patch: { signataire: e.target.value } })} />
          </Field>
          <button type="button" className="btn btn-primary" disabled={!accepted || !values.signataire.trim()} onClick={() => dispatch({ type: 'sign' })}>
            Signer électroniquement
          </button>
          <p className="field-hint">Démonstration : la signature est simulée.</p>
        </div>
      )}
    </>
  )
}

function AppointmentPage() {
  const cab = useCabinet()
  const { state, dispatch } = useDemo()
  const slots = nextSlots(state.today)
  const chosen = state.values.creneau

  return (
    <>
      <p className="lead">
        Votre lettre est signée, merci ! Choisissez un créneau pour votre rendez-vous d'onboarding avec {cab.collaborateur.nom} et {cab.expert.nom}.
      </p>
      <div className="slots" role="radiogroup" aria-label="Créneaux disponibles">
        {slots.map((s) => (
          <button key={s} type="button" role="radio" aria-checked={chosen === s} className={chosen === s ? 'slot is-on' : 'slot'} onClick={() => dispatch({ type: 'patch', patch: { creneau: s } })}>
            {formatSlotFr(s)}
          </button>
        ))}
      </div>
      {chosen && <p className="callout" role="status">Rendez-vous réservé : {formatSlotFr(chosen)}. Une invitation vous est envoyée par mail.</p>}
    </>
  )
}

function ToolsPage() {
  const cab = useCabinet()
  const { state, dispatch } = useDemo()
  const { values } = state

  return (
    <>
      <p className="lead">Pour que notre premier rendez-vous soit utile, prenez quelques minutes pour découvrir votre outil de comptabilité.</p>
      <ol className="tasks">
        <li className={values.videoVue ? 'task is-done' : 'task'}>
          <div className="video" role="img" aria-label="Vidéo de présentation">
            <button type="button" className="video-play" onClick={() => dispatch({ type: 'patch', patch: { videoVue: true } })}>
              {values.videoVue ? '✓ Vue' : '▶ Lire'}
            </button>
            <span className="video-title">Bienvenue chez {cab.nom} · Pennylane en 4 minutes</span>
          </div>
        </li>
        <li className={values.banqueConnectee ? 'task is-done' : 'task'}>
          <div>
            <p className="doc-label">Connecter votre banque</p>
            <p className="doc-hint">Une fois votre invitation Pennylane reçue (sous 3 jours ouvrés)</p>
          </div>
          <button type="button" className="btn btn-outline" onClick={() => dispatch({ type: 'patch', patch: { banqueConnectee: !values.banqueConnectee } })}>
            {values.banqueConnectee ? '✓ Fait' : 'Marquer comme fait'}
          </button>
        </li>
      </ol>
      <p className="callout">Arrivez avec vos questions : nous les prendrons une par une pendant le rendez-vous.</p>
    </>
  )
}

function DonePage() {
  const cab = useCabinet()
  const { state } = useDemo()
  const eff = effective(state)
  const { values } = state

  return (
    <>
      <p className="lead">Votre dossier est complet, {values.prenom}. Voici où nous en sommes.</p>
      <ul className="recap">
        <li>✓ Informations de {values.societe} enregistrées</li>
        <li>✓ Pièces déposées dans votre dossier sécurisé</li>
        <li>✓ Lettre de mission signée</li>
        <li>✓ Rendez-vous le {eff.creneau ? formatSlotFr(eff.creneau) : 'à confirmer'}</li>
      </ul>
      <h2 className="subhead">Ce qui se passe maintenant</h2>
      <ul className="next">
        <li>{cab.collaborateur.nom} crée vos accès Pennylane : vous recevez une invitation par mail.</li>
        <li>Nous ouvrons votre compte impots.gouv : un mail à valider sous 72 heures vous sera envoyé.</li>
        <li>
          Votre contact : {cab.collaborateur.nom}, <a href={`mailto:${cab.collaborateur.email}`}>{cab.collaborateur.email}</a>
        </li>
      </ul>
    </>
  )
}
