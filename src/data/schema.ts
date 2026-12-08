/**
 * Source de vérité du modèle de données de la démo.
 * La vue « Coulisses » l'affiche telle quelle, étape par étape ; la même description
 * pourra produire les migrations SQL le jour où il y a une vraie base.
 */
export interface ColumnDef {
  name: string
  type: string
  pk?: boolean
  notNull?: boolean
  fk?: string // "table(colonne)"
  allowed?: string[]
  defaultSql?: string
  note?: string
  /** Étape à partir de laquelle la colonne existe. Par défaut : celle de la table. */
  appearsAtStep?: number
}

export interface TableDef {
  name: string
  appearsAtStep: number
  description: string
  rls: string[]
  columns: ColumnDef[]
}

const id: ColumnDef = { name: 'id', type: 'uuid', pk: true, defaultSql: 'gen_random_uuid()' }
const clientId: ColumnDef = { name: 'client_id', type: 'uuid', notNull: true, fk: 'clients(id)' }

export const TABLES: TableDef[] = [
  {
    name: 'cabinet_members',
    appearsAtStep: 0,
    description: "L'équipe du cabinet : expert-comptable, collaborateurs, assistante.",
    rls: ["Lecture pour toute l'équipe. Modification réservée à l'expert-comptable."],
    columns: [
      id,
      { name: 'nom', type: 'text', notNull: true },
      { name: 'role', type: 'text', notNull: true, allowed: ['expert_comptable', 'collaborateur', 'assistante'] },
      { name: 'email', type: 'text', notNull: true },
    ],
  },
  {
    name: 'clients',
    appearsAtStep: 0,
    description: 'Un seul enregistrement par client, de prospect à client actif : pas de changement d’outil entre les deux.',
    rls: [
      'Un client ne voit que sa propre ligne (via son contact).',
      "L'équipe voit les clients dont elle est responsable ; l'expert-comptable les voit tous.",
    ],
    columns: [
      id,
      { name: 'created_at', type: 'timestamptz', notNull: true, defaultSql: 'now()' },
      { name: 'raison_sociale', type: 'text', notNull: true },
      {
        name: 'statut',
        type: 'text',
        notNull: true,
        allowed: ['prospect', 'contrat_a_signer', 'onboarding', 'actif'],
        note: 'Passer à « contrat_a_signer » déclenche l’envoi du lien.',
      },
      { name: 'responsable_id', type: 'uuid', fk: 'cabinet_members(id)' },
      { name: 'siren', type: 'text', appearsAtStep: 2 },
      { name: 'forme_juridique', type: 'text', appearsAtStep: 2 },
      {
        name: 'secteur',
        type: 'text',
        allowed: ['services', 'ecommerce', 'btp', 'restauration'],
        appearsAtStep: 2,
        note: 'Pilote les honoraires et le niveau de risque.',
      },
      { name: 'regime_tva', type: 'text', allowed: ['franchise', 'reel_simplifie', 'reel_normal'], appearsAtStep: 2 },
      { name: 'nb_salaries', type: 'int', appearsAtStep: 2 },
      { name: 'investissements', type: 'boolean', appearsAtStep: 2, note: 'Crypto, immobilier… change le conseil.' },
      { name: 'onboarding_termine_le', type: 'date', appearsAtStep: 6 },
    ],
  },
  {
    name: 'contacts',
    appearsAtStep: 0,
    description: 'Les personnes rattachées à un client. Le dirigeant se connecte avec un lien magique, sans mot de passe.',
    rls: ['Un contact ne lit que les contacts de son client.'],
    columns: [
      id,
      clientId,
      { name: 'prenom', type: 'text', notNull: true },
      { name: 'nom', type: 'text', notNull: true },
      { name: 'email', type: 'text', notNull: true },
      { name: 'role', type: 'text', notNull: true, defaultSql: "'dirigeant'" },
    ],
  },
  {
    name: 'evenements',
    appearsAtStep: 0,
    description: 'Journal de tout ce qui se passe sur un dossier : actions du client, automatisations, actions du cabinet.',
    rls: ['Lecture réservée à l’équipe. Écriture par les automatisations et l’équipe uniquement.'],
    columns: [
      id,
      clientId,
      { name: 'type', type: 'text', notNull: true },
      { name: 'detail', type: 'text' },
      { name: 'source', type: 'text', notNull: true, allowed: ['client', 'automatisation', 'equipe'] },
      { name: 'cree_le', type: 'timestamptz', notNull: true, defaultSql: 'now()' },
    ],
  },
  {
    name: 'questionnaires',
    appearsAtStep: 2,
    description: "Questionnaire d'acceptation de la mission et questionnaire anti-blanchiment, préremplis depuis les réponses du client.",
    rls: ["Lecture et écriture réservées à l'équipe : le client n'y accède pas."],
    columns: [
      id,
      clientId,
      { name: 'type', type: 'text', notNull: true, allowed: ['acceptation_mission', 'lcb_ft'] },
      { name: 'niveau_risque', type: 'text', notNull: true, allowed: ['faible', 'moyen', 'eleve'] },
      { name: 'reponses', type: 'jsonb', note: 'Réponses du client, copiées sans ressaisie.' },
      { name: 'valide_par', type: 'uuid', fk: 'cabinet_members(id)', appearsAtStep: 3 },
      { name: 'valide_le', type: 'date', appearsAtStep: 3 },
    ],
  },
  {
    name: 'documents',
    appearsAtStep: 3,
    description: "Pièces déposées par le client. La base ne garde que le chemin et les dates : le fichier lui-même reste dans le SharePoint du cabinet.",
    rls: ['Un client dépose et voit ses propres pièces.', "L'équipe voit les pièces des clients dont elle est responsable."],
    columns: [
      id,
      clientId,
      { name: 'type', type: 'text', notNull: true, allowed: ['identite', 'rib', 'justificatif_domicile'] },
      { name: 'fichier', type: 'text', notNull: true, note: 'Chemin dans le dossier SharePoint du client.' },
      { name: 'expire_le', type: 'date', note: 'Déclenche une alerte avant échéance.' },
      { name: 'verifie', type: 'boolean', defaultSql: 'false', appearsAtStep: 4 },
    ],
  },
  {
    name: 'lettres_mission',
    appearsAtStep: 3,
    description: 'Lettre de mission générée depuis le modèle du cabinet, puis signée.',
    rls: ['Un client lit sa lettre et peut la signer.', 'Seule l’équipe crée ou modifie une lettre.'],
    columns: [
      id,
      clientId,
      { name: 'modele', type: 'text', notNull: true },
      { name: 'type_mission', type: 'text', notNull: true },
      { name: 'date_debut', type: 'date', notNull: true },
      { name: 'honoraires_mensuels', type: 'numeric(8,2)', notNull: true, note: 'Calculés depuis le secteur et les salariés.' },
      { name: 'statut', type: 'text', notNull: true, allowed: ['brouillon', 'envoyee', 'signee'] },
      { name: 'signee_le', type: 'timestamptz', appearsAtStep: 4 },
      { name: 'fournisseur_signature', type: 'text', appearsAtStep: 4 },
    ],
  },
  {
    name: 'acces_outils',
    appearsAtStep: 4,
    description: 'Accès à créer pour le client : Pennylane, compte impots.gouv. Chaque « fait » déclenche le mail suivant.',
    rls: ["Lecture et écriture réservées à l'équipe."],
    columns: [
      id,
      clientId,
      { name: 'outil', type: 'text', notNull: true, allowed: ['pennylane', 'impots_gouv'] },
      { name: 'statut', type: 'text', notNull: true, allowed: ['a_creer', 'invite', 'cree'] },
      { name: 'mis_a_jour_le', type: 'timestamptz', defaultSql: 'now()' },
    ],
  },
  {
    name: 'rendez_vous',
    appearsAtStep: 5,
    description: "Rendez-vous pris par le client, avec le collaborateur et l'expert-comptable.",
    rls: ['Un client voit ses rendez-vous.', "L'équipe voit les rendez-vous de ses dossiers."],
    columns: [
      id,
      clientId,
      { name: 'type', type: 'text', notNull: true, allowed: ['onboarding'] },
      { name: 'debut', type: 'timestamptz', notNull: true },
      { name: 'participants', type: 'text' },
    ],
  },
]

export function columnAppearsAt(table: TableDef, col: ColumnDef): number {
  return col.appearsAtStep ?? table.appearsAtStep
}

export function visibleTables(step: number): TableDef[] {
  return TABLES.filter((t) => t.appearsAtStep <= step)
}

export function visibleColumns(table: TableDef, step: number): ColumnDef[] {
  return table.columns.filter((c) => columnAppearsAt(table, c) <= step)
}

function columnSql(c: ColumnDef): string {
  const parts = [c.name, c.type]
  if (c.pk) parts.push('primary key')
  if (c.notNull && !c.pk) parts.push('not null')
  if (c.defaultSql) parts.push(`default ${c.defaultSql}`)
  if (c.fk) parts.push(`references ${c.fk}`)
  if (c.allowed) parts.push(`check (${c.name} in (${c.allowed.map((a) => `'${a}'`).join(', ')}))`)
  return parts.join(' ')
}

/** SQL de création de la table, avec uniquement les colonnes déjà apparues à cette étape. */
export function toSql(table: TableDef, step: number): string {
  const cols = visibleColumns(table, step).map((c) => `  ${columnSql(c)}`)
  return [
    `create table ${table.name} (`,
    cols.join(',\n'),
    ');',
    '',
    `alter table ${table.name} enable row level security;`,
  ].join('\n')
}
