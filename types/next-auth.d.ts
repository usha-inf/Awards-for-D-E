import 'next-auth';

declare module 'next-auth' {
  interface Session {
    user: {
      email: string;
    };
  }

  interface User {
    id: string;
    email: string;
  }
}
