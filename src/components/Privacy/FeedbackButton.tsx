import { SUPPORT_EMAIL } from '../../config/contact';

export default function FeedbackButton() {
  return <a href={'mailto:' + SUPPORT_EMAIL}>Email support</a>;
}
