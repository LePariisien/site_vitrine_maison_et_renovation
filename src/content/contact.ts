export type ContactContent = {
  email: string;
  phone?: string;
  address?: string;
};

export const contactContent: ContactContent = {
  email: 'contact@templatevitrine.fr',
  phone: '01 23 45 67 89',
  address: '12 rue de l’Exemple, 75000 Paris',
};
