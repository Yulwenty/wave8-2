/**
 * A simple markdown-to-HTML converter.
 * It supports:
 * - **bold** -> <b>bold</b>
 * - *list* -> <li>list</li>
 * - ### heading -> <h3>heading</h3>
 * - Newlines -> <br>
 * @param {string} text - The text to convert.
 * @returns {string} The converted HTML.
 */
const markdownToHTML = (text) => {
  return text
    .replace(/\*\*(.*?)\*\*/g, '<b>$1</b>') // Bold
    .replace(/^\* (.*$)/gim, '<li>$1</li>') // List items
    .replace(/^### (.*$)/gim, '<h3>$1</h3>') // H3 Heading
    .replace(/\n/g, '<br>'); // Newlines
};

const chatBox = document.getElementById('chat-box');
const chatForm = document.getElementById('chat-form');
const userInput = document.getElementById('user-input');

/**
 * Appends a message to the chat box.
 * @param {string} message - The message content.
 * @param {string} sender - 'user' or 'bot'.
 * @returns {HTMLElement} The created message element.
 */
const addMessage = (message, sender, isHTML = false) => {
  const messageElement = document.createElement('div');
  messageElement.classList.add('message', sender);
  if (isHTML) {
    messageElement.innerHTML = message;
  } else {
    messageElement.textContent = message;
  }
  chatBox.appendChild(messageElement);
  chatBox.scrollTop = chatBox.scrollHeight; // Scroll to the bottom
  return messageElement;
};

chatForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const userMessage = userInput.value.trim();
  if (!userMessage) {
    return;
  }

  // 1. Add user's message to the chat box
  addMessage(userMessage, 'user');

  // 2. Show a temporary "Thinking..." bot message
  const thinkingMessage = addMessage('Thinking...', 'bot');
  thinkingMessage.id = 'thinking-message'; // Assign an ID to find it later

  // Clear the input field
  userInput.value = '';

  try {
    // 3. Send the user's message to the backend API
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        conversation: [{ role: 'user', text: userMessage }],
      }),
    });

    if (!response.ok) {
      throw new Error('Network response was not ok.');
    }

    const result = await response.json();
    const botReply = result.data;

    // 4. Replace "Thinking..." with the actual reply
    const thinkingElement = document.getElementById('thinking-message');
    if (thinkingElement) {
      if (botReply) {
        const formattedReply = markdownToHTML(botReply);
        thinkingElement.innerHTML = formattedReply;
      } else {
        // Handle case where response is successful but data is empty
        thinkingElement.innerHTML = 'Sorry, no response received.';
      }
      thinkingElement.removeAttribute('id'); // Clean up the ID
    }
  } catch (error) {
    console.error('Error:', error);
    // 5. Handle errors
    const thinkingElement = document.getElementById('thinking-message');
    if (thinkingElement) {
      thinkingElement.innerHTML = 'Failed to get response from server.';
      thinkingElement.removeAttribute('id');
    }
  }
});
