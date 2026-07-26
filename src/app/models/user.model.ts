export interface User {
  id: string;
  email: string;
  name: string;
  role: string;
  purchased_pdfs?: string[];
}