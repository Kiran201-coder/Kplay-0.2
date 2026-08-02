export interface DeveloperProfile {
  name: string;
  role: string;
  avatarUrl: string;
  bio: string;
  version: string;
  buildNumber: string;
  socials: {
    instagram: {
      name: string;
      handle: string;
      url: string;
    };
    facebook: {
      name: string;
      handle: string;
      url: string;
    };
    github: {
      name: string;
      handle: string;
      url: string;
    };
    telegram: {
      name: string;
      handle: string;
      url: string;
    };
    discord: {
      name: string;
      handle: string;
      url: string;
    };
  };
  support: {
    githubRepo: string;
    email: string;
  };
}

export const DEVELOPER_CONFIG: DeveloperProfile = {
  name: '𝚱 𝚰 𝚪 𝚫 𝚴 ⚡︎',
  role: 'Lead KPlay Android Developer',
  avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
  bio: 'Crafting high-fidelity local audio engines & sleek glassmorphic UI experiences.',
  version: 'v3.8.5-Pro',
  buildNumber: 'Build 2026.08.15',
  socials: {
    instagram: {
      name: 'Instagram',
      handle: '@nzo.trx',
      url: 'https://www.instagram.com/nzo.trx?igsh=amZqZTdvODVxb3ln'
    },
    facebook: {
      name: 'Facebook',
      handle: '𝚱 𝚰 𝚪 𝚫 𝚴',
      url: 'https://www.facebook.com/share/197xPLbQtU/'
    },
    github: {
      name: 'GitHub',
      handle: '@Kiran201-coder',
      url: 'https://github.com/Kiran201-coder'
    },
    telegram: {
      name: 'Telegram Channel',
      handle: '@kplay_audio',
      url: 'https://t.me/kplay_audio'
    },
    discord: {
      name: 'Discord Community',
      handle: 'KPlay Audio Lab',
      url: 'https://discord.gg/kplay'
    }
  },
  support: {
    githubRepo: 'https://github.com/Kiran201-coder/KPlay-Android',
    email: 'kiran.dev@kplay.audio'
  }
};
