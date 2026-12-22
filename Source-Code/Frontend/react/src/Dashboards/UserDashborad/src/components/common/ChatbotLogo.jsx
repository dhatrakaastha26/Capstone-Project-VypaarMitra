import chatbotLogoImg from '../../assets/chatbot-logo.png';
import './ChatbotLogo.css';

/**
 * Animated AI Business Advisor logo using the custom navy & gold robot emblem.
 * Features a gentle floating pop-up / pop-down motion and subtle drop shadow.
 */
function ChatbotLogo({ size = 56, animated = true, className = '' }) {
  return (
    <span
      className={`usr-bot-logo ${animated ? 'usr-bot-logo--animated' : ''} ${className}`.trim()}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <img
        src={chatbotLogoImg}
        alt=""
        width={size}
        height={size}
        draggable={false}
        className="usr-bot-logo__img"
      />
    </span>
  );
}

export default ChatbotLogo;
