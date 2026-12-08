import type { Cabinet } from './types'

/**
 * Charte relevée sur syscoconsulting.fr (feuille de style du site) : rouge #E90000, police Inter,
 * fond #F7F7F7, bordures #E6E6E6, boutons en pilule, cartes à 15 px.
 * Le gris de texte secondaire (#797979 sur le site) est foncé à #6b6b6b pour rester lisible (contraste AA).
 *
 * L'équipe ci-dessous est fictive : à remplacer par les vrais noms avant une démo devant le cabinet.
 */
export const sysco: Cabinet = {
  id: 'sysco',
  nom: 'Sysco Consulting',
  description: 'Rosny-sous-Bois · charte du site',
  logo: 'logos/sysco.png',
  initiale: 'S',
  theme: {
    brand: '#e90000',
    ink: '#2b2b2b',
    muted: '#6b6b6b',
    bg: '#f7f7f7',
    line: '#e6e6e6',
    font: "'Inter Variable', Inter, system-ui, sans-serif",
    radius: '15px',
    buttonRadius: '999px',
  },
  expert: { nom: 'Inès Marchand', role: 'Expert-comptable', email: 'ines@sysco.example' },
  collaborateur: { nom: 'Thomas Girard', role: 'Collaborateur', email: 'thomas@sysco.example' },
  assistante: { nom: 'Léa Perrin', role: 'Assistante', email: 'lea@sysco.example' },
}
