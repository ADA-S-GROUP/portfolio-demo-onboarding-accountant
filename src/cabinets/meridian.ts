import type { Cabinet } from './types'

/** Cabinet fictif par défaut : aucune ressemblance avec un vrai cabinet. */
export const meridian: Cabinet = {
  id: 'meridian',
  nom: 'Cabinet Meridian',
  description: 'Cabinet fictif · vert, neutre',
  initiale: 'M',
  theme: { brand: '#1f5f4a' },
  expert: { nom: 'Inès Marchand', role: 'Expert-comptable', email: 'ines@meridian.example' },
  collaborateur: { nom: 'Thomas Girard', role: 'Collaborateur', email: 'thomas@meridian.example' },
  assistante: { nom: 'Léa Perrin', role: 'Assistante', email: 'lea@meridian.example' },
}
