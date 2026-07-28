// ===== EXERCICES : SINGLETON PATTERN =====

// Exercice 1 : Singleton pour un gestionnaire d'authentification
// Créez un Singleton pour gérer l'authentification utilisateur.

interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'user' | 'guest';
}

// TODO: Le gestionnaire doit :
// - Stocker l'utilisateur actuel (un seul à la fois)
// - Permettre la connexion/déconnexion
// - Fournir des informations sur l'utilisateur connecté
// - Vérifier les permissions

// Exercice 2 : Singleton pour un pool de connexions
// Créez un Singleton pour gérer un pool de connexions.

interface Connection {
  id: string;
  host: string;
  port: number;
  isConnected: boolean;
}

// TODO: Le pool doit :
// - Maintenir un nombre maximum de connexions
// - Réutiliser les connexions existantes
// - Créer de nouvelles connexions si nécessaire
// - Libérer les connexions inutilisées

// Exercice 3 : Singleton pour un gestionnaire d'état (State Manager)
// Créez un Singleton pour gérer l'état global d'une application.

interface AppState {
  theme: 'light' | 'dark';
  language: string;
  user: User | null;
  notifications: Notification[];
}

// TODO: Le state manager doit :
// - Stocker l'état global
// - Permettre de lire/écrire l'état
// - Notifier les observers quand l'état change
// - Fournir un historique des changements (undo/redo)
