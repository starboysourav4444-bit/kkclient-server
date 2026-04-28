import React, { useState } from 'react';
import { FaChevronDown, FaChevronUp, FaEnvelope } from 'react-icons/fa';

function Help() {
  const [expandedFaq, setExpandedFaq] = useState(null);

  const faqs = [
    {
      question: 'How do I save a contact?',
      answer: 'Go to Contacts in the sidebar, click "Add Contact", enter the name and phone number, then click "Save Contact". The contact will be saved and appear in your contact list.'
    },
    {
      question: 'How do I call someone?',
      answer: 'Select a contact from your contacts list, then click either the Video Call (📹) or Voice Call (🎤) button. If the person is online, they will receive your call.'
    },
    {
      question: 'How do I send a message?',
      answer: 'Select a contact, type your message in the message input box at the bottom of the chat panel, and press Enter or click the Send button.'
    },
    {
      question: 'How do I create a group?',
      answer: 'Go to Groups in the sidebar, click "Create Group", enter a group name and description, then click "Create Group". You can then invite members to the group.'
    },
    {
      question: 'How do I see my call history?',
      answer: 'Click on "Calls" in the sidebar to view all your incoming and outgoing calls with duration and status.'
    },
    {
      question: 'How do I manage files?',
      answer: 'Go to Files to view all shared files. You can download files and delete files you no longer need.'
    },
    {
      question: 'How do I enable notifications?',
      answer: 'Go to Settings, find the Notifications section, and toggle "Enable Notifications" to receive alerts for messages and calls.'
    },
    {
      question: 'Why can\'t I see someone online?',
      answer: 'The person must be logged in to ConnectPro. They will appear as "Online" with a green dot. If they\'re offline, you can still send them messages.'
    }
  ];

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h2>❓ Help & Support</h2>
        <p>Find answers to common questions</p>
      </div>

      {/* FAQs */}
      <div style={styles.faqSection}>
        <h3 style={styles.sectionTitle}>Frequently Asked Questions</h3>
        <div style={styles.faqList}>
          {faqs.map((faq, index) => (
            <div key={index} style={styles.faqItem}>
              <button
                onClick={() => setExpandedFaq(expandedFaq === index ? null : index)}
                style={styles.faqQuestion}
              >
                <span>{faq.question}</span>
                {expandedFaq === index ? <FaChevronUp /> : <FaChevronDown />}
              </button>
              {expandedFaq === index && (
                <div style={styles.faqAnswer}>
                  {faq.answer}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Contact Support */}
      <div style={styles.contactSection}>
        <h3 style={styles.sectionTitle}>Need More Help?</h3>
        <div style={styles.contactCard}>
          <FaEnvelope style={styles.contactIcon} />
          <h4>Contact Support</h4>
          <p>Email us at support@connectpro.com</p>
          <a href="mailto:support@connectpro.com" style={styles.contactBtn}>
            Send Email
          </a>
        </div>
      </div>

      {/* About */}
      <div style={styles.aboutSection}>
        <h3 style={styles.sectionTitle}>About ConnectPro</h3>
        <p>
          ConnectPro is an integrated communications platform that allows you to save contacts, send messages, make voice and video calls, and collaborate with groups.
        </p>
        <p>
          <strong>Version:</strong> 1.0.0<br />
          <strong>Last Updated:</strong> April 2024<br />
          <strong>Contact:</strong> info@connectpro.com
        </p>
      </div>
    </div>
  );
}

const styles = {
  container: {
    padding: '20px',
    maxWidth: '900px',
    margin: '0 auto'
  },
  header: {
    marginBottom: '30px',
    paddingBottom: '15px',
    borderBottom: '2px solid #e0e7ff'
  },
  faqSection: {
    marginBottom: '30px'
  },
  sectionTitle: {
    fontSize: '1.2rem',
    fontWeight: '600',
    marginBottom: '15px',
    color: '#333'
  },
  faqList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px'
  },
  faqItem: {
    background: 'white',
    border: '1px solid #e0e7ff',
    borderRadius: '12px',
    overflow: 'hidden'
  },
  faqQuestion: {
    width: '100%',
    padding: '15px',
    background: 'white',
    border: 'none',
    cursor: 'pointer',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontSize: '1rem',
    fontWeight: '600',
    color: '#333',
    transition: 'all 0.3s'
  },
  faqAnswer: {
    padding: '15px',
    background: '#f9f9f9',
    borderTop: '1px solid #e0e7ff',
    color: '#666',
    lineHeight: '1.6'
  },
  contactSection: {
    marginBottom: '30px'
  },
  contactCard: {
    background: 'linear-gradient(135deg, #e8f0ff 0%, #f0f4ff 100%)',
    padding: '30px',
    borderRadius: '12px',
    textAlign: 'center',
    border: '1px solid #dde5ff'
  },
  contactIcon: {
    fontSize: '2.5rem',
    color: '#4a69bd',
    marginBottom: '15px'
  },
  contactBtn: {
    display: 'inline-block',
    marginTop: '15px',
    padding: '10px 20px',
    background: '#4a69bd',
    color: 'white',
    textDecoration: 'none',
    borderRadius: '8px',
    fontWeight: '600',
    transition: 'all 0.3s'
  },
  aboutSection: {
    background: 'white',
    padding: '20px',
    borderRadius: '12px',
    border: '1px solid #e0e7ff'
  }
};

export default Help;