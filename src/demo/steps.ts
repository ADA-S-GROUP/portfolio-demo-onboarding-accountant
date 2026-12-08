export interface StepDef {
  id: string
  title: string
  /** Libellé court dans le stepper client. */
  short: string
  /** Ce que le présentateur peut dire, tiré du flux décrit par la comptable. */
  notes: string[]
  /** Ce qui se déclenche tout seul en coulisses quand le client termine cette page. */
  automations: string[]
}

export const STEPS: StepDef[] = [
  {
    id: 'welcome',
    title: 'Bienvenue',
    short: 'Bienvenue',
    notes: [
      "Aujourd'hui : le lien d'onboarding part à la main, par mail, après le rendez-vous de prospection.",
      "Ici : dès que le prospect passe à « contrat à signer » dans le CRM, il reçoit un lien unique vers son espace.",
      "Le client voit tout de suite le parcours, sa durée, et qui s'occupe de lui.",
    ],
    automations: [
      "CRM : statut « contrat à signer » → envoi du lien d'onboarding",
      'Création du dossier client dans la base',
    ],
  },
  {
    id: 'company',
    title: 'Votre société',
    short: 'Votre société',
    notes: [
      "Ces réponses alimentent le questionnaire d'acceptation de la mission et le questionnaire anti-blanchiment : plus de double saisie.",
      'Changer le secteur ou cocher « investissements » fait bouger le niveau de risque et, plus loin, les honoraires.',
      "Le client en dit souvent plus ici qu'en prospection (crypto, immobilier) : c'est ce qui change le conseil.",
    ],
    automations: [
      "Questionnaires d'acceptation et LAB préremplis depuis ces réponses",
      'Niveau de risque calculé automatiquement',
    ],
  },
  {
    id: 'documents',
    title: 'Vos documents',
    short: 'Vos documents',
    notes: [
      "Fini les pièces d'identité et RIB par mail : dépôt dans un espace sécurisé du cabinet.",
      "La date d'expiration de la pièce est saisie une fois : une alerte part avant l'échéance, au lieu de s'en rendre compte en décalé.",
      "Démo : rien n'est réellement téléversé. En production, les fichiers vont dans le SharePoint du cabinet, un dossier par client.",
    ],
    automations: [
      'Pièces classées dans le dossier client du cabinet',
      "Alerte programmée avant l'expiration de la pièce d'identité",
      'Lettre de mission générée depuis le modèle, champs fusionnés',
    ],
  },
  {
    id: 'engagement',
    title: 'Lettre de mission',
    short: 'Lettre de mission',
    notes: [
      'Même modèle standardisé qu\'avant, mais les champs sont remplis tout seuls : nom, société, mission, date de début, honoraires.',
      'Les honoraires suivent le secteur et le nombre de salariés : revenir en arrière, changer le secteur, la lettre se met à jour.',
      "Le collaborateur relit juste les parties modifiées avant l'envoi : fini la lettre qui garde le nom du client précédent.",
      'Démo : la signature est simulée. En production : appel API à la solution de signature choisie par le cabinet.',
    ],
    automations: [
      'Mail de bienvenue au client, au collaborateur et à l\'expert-comptable',
      'Tâche « créer les accès Pennylane » pour le collaborateur (sous 3 jours)',
      "Lien de prise de rendez-vous d'onboarding envoyé",
    ],
  },
  {
    id: 'appointment',
    title: "Rendez-vous d'onboarding",
    short: 'Rendez-vous',
    notes: [
      'La lettre signée déclenche la prise de rendez-vous : plus de « quand êtes-vous disponible ? ».',
      "Le collaborateur est invité avec l'expert-comptable : ils rencontrent le client ensemble, au même niveau d'information.",
    ],
    automations: [
      "Invitation envoyée au collaborateur et à l'expert-comptable",
      'Rappel automatique la veille',
    ],
  },
  {
    id: 'tools',
    title: 'Vos accès Pennylane',
    short: 'Accès Pennylane',
    notes: [
      "Le cabinet veut arrêter d'attendre l'onboarding pour présenter Pennylane : le client regarde d'abord une courte vidéo, connecte sa banque, et arrive avec ses questions.",
      "Côté cabinet : le collaborateur crée les accès Pennylane et le compte impots.gouv, chaque « fait » déclenche le mail suivant.",
    ],
    automations: [
      'Invitation Pennylane envoyée par le collaborateur',
      'Compte impots.gouv créé → mail pré-rédigé au client (validation sous 72 h)',
    ],
  },
  {
    id: 'done',
    title: 'Tout est en place',
    short: 'Terminé',
    notes: [
      'Le client reste dans le CRM, avec le statut « actif » : il ne change pas d\'outil entre prospect et client.',
      "Vue équipe : le dossier sort de « à traiter », les indicateurs bougent.",
      "Vue coulisses : montrer les tables remplies d'un bout à l'autre, et le journal des événements.",
    ],
    automations: ['Statut client → actif', 'Dossier passé en suivi courant (échéances fiscales)'],
  },
]

export const LAST_STEP = STEPS.length - 1
