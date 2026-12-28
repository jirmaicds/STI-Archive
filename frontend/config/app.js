// Frontend configuration for STI Archives demo (same-origin, no external backend)
const config = {
  api: {
    baseUrl: '',
    timeout: 10000,
    endpoints: {
      register: '/api/auth/register',
      login: '/api/auth/login',
      profile: '/api/auth/profile',
      logout: '/api/auth/logout',
      activate: '/api/auth/verify',
      forgotPassword: '/api/auth/forgot-password',
      resetPassword: '/api/auth/reset-password',
      verifyResetCode: '/api/auth/verify-reset-code',
      resetPasswordWithCode: '/api/auth/reset-password',
      approveUser: '/api/auth/approve-user',
      activityLog: '/api/activity/log',
      activityLogs: '/api/activity/logs',
      activityCount: '/api/activity/count'
    }
  },

  ui: {
    theme: {
      primaryColor: '#007bff',
      secondaryColor: '#6c757d',
      successColor: '#28a745',
      errorColor: '#dc3545',
      warningColor: '#ffc107'
    },
    breakpoints: {
      mobile: '768px',
      tablet: '1024px',
      desktop: '1200px'
    }
  },

  app: {
    name: 'STI Archives (Demo)',
    version: '1.0.0',
    debug: true,
    storageKeys: {
      token: 'sti_auth_token',
      user: 'sti_user_data'
    }
  }
};

export default config;
