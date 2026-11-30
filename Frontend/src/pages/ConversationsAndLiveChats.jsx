import React, { useState, useEffect } from "react";
import "./ConversationsAndLiveChats.css";

function ConversationsAndLiveChats() {
  const [conversations, setConversations] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [message, setMessage] = useState("");
  const [chatMessages, setChatMessages] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [customersLoading, setCustomersLoading] = useState(true);
  const [chatLoading, setChatLoading] = useState(false);

  const token = localStorage.getItem("access_token");

  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  async function fetchConversations() {
    try {
      const res = await fetch("http://localhost:8000/api/conversations/", {
        headers,
      });

      if (res.ok) {
        const data = await res.json();
        const list = data.results || (Array.isArray(data) ? data : []);

        setConversations(list);
        return list;
      }
    } catch (err) {
      console.error("Error fetching conversations:", err);
    }

    return [];
  }

  async function fetchCustomers() {
    setCustomersLoading(true);

    try {
      const res = await fetch("http://localhost:8000/api/customers/", {
        headers,
      });

      if (res.ok) {
        const data = await res.json();
        const list = data.results || (Array.isArray(data) ? data : []);

        setCustomers(list);
      } else {
        console.error("Failed to fetch customers:", res.status);
      }
    } catch (err) {
      console.error("Error fetching customers:", err);
    } finally {
      setCustomersLoading(false);
    }
  }

  async function fetchHistory(conversationId) {
    setChatLoading(true);
    setChatMessages([]);

    try {
      const res = await fetch(
        `http://localhost:8000/api/conversations/${conversationId}/history/`,
        { headers },
      );

      if (res.ok) {
        const data = await res.json();
        const list = data.results || (Array.isArray(data) ? data : []);

        setChatMessages(list);
      }
    } catch (err) {
      console.error("Error fetching chat history:", err);
    } finally {
      setChatLoading(false);
    }
  }

  useEffect(() => {
    fetchCustomers();
    loadConversations();
  }, []);

  async function loadConversations() {
    setLoading(true);
    await fetchConversations();
    setLoading(false);
  }

  function findCustomerConversation(customer, conversationList) {
    return conversationList.find(
      (conv) =>
        (conv.customer_name || "").trim().toLowerCase() ===
        (customer.full_name || "").trim().toLowerCase(),
    );
  }

  async function selectCustomer(customer) {
    setSelectedCustomer(customer);
    setSelectedConversation(null);
    setChatMessages([]);

    const existingConversation = findCustomerConversation(
      customer,
      conversations,
    );

    if (existingConversation) {
      setSelectedConversation(existingConversation);
      fetchHistory(existingConversation.conversation_id);
      return;
    }
    try {
      const res = await fetch("http://localhost:8000/api/conversations/", {
        method: "POST",
        headers,
        body: JSON.stringify({
          subject: "Live Chat",
          customer_name: customer.full_name,
          priority: "NORMAL",
          description: "Live chat with customer",
        }),
      });

      if (res.ok) {
        const created = await res.json();

        const updatedConversations = await fetchConversations();

        const conversation = created.conversation_id
          ? created
          : findCustomerConversation(customer, updatedConversations);

        if (conversation) {
          setSelectedConversation(conversation);
          fetchHistory(conversation.conversation_id);
        }
      } else {
        const err = await res.json();
        alert(err.error || "Unable to start conversation.");
      }
    } catch (err) {
      console.error("Error starting conversation:", err);
      alert("Unable to connect to the conversation server.");
    }
  }

  async function sendMessage() {
    if (message.trim() === "" || !selectedConversation) return;

    const textToSend = message.trim();
    setMessage("");

    try {
      const res = await fetch(
        `http://localhost:8000/api/conversations/${selectedConversation.conversation_id}/messages/`,
        {
          method: "POST",
          headers,
          body: JSON.stringify({
            sender_type: "AGENT",
            message_text: textToSend,
          }),
        },
      );

      if (res.ok) {
        fetchHistory(selectedConversation.conversation_id);
        fetchConversations();
      } else {
        const err = await res.json();
        alert(err.error || "Failed to send message.");
        setMessage(textToSend);
      }
    } catch (err) {
      console.error("Error sending message:", err);
      setMessage(textToSend);
    }
  }

  function deleteChat() {
    if (!selectedConversation) return;

    const confirmDelete = window.confirm(
      `Delete chat with ${selectedCustomer.full_name}?`,
    );

    if (!confirmDelete) return;

    setConversations((prev) =>
      prev.filter(
        (conv) => conv.conversation_id !== selectedConversation.conversation_id,
      ),
    );

    setSelectedCustomer(null);
    setSelectedConversation(null);
    setChatMessages([]);
  }

  const filteredCustomers = customers.filter(
    (customer) =>
      (customer.full_name || "").toLowerCase().includes(search.toLowerCase()) ||
      (customer.email || "").toLowerCase().includes(search.toLowerCase()),
  );

  const statusCounts = conversations.reduce((counts, conversation) => {
    const status = conversation.status || "Unknown";
    counts[status] = (counts[status] || 0) + 1;
    return counts;
  }, {});

  const chartStatuses = Object.entries(statusCounts);

  const maxStatusCount = Math.max(
    1,
    ...chartStatuses.map(([, count]) => count),
  );

  function getMessageDate(date) {
    const messageDate = new Date(date);
    const today = new Date();
    const yesterday = new Date();

    yesterday.setDate(today.getDate() - 1);

    if (messageDate.toDateString() === today.toDateString()) {
      return "Today";
    }

    if (messageDate.toDateString() === yesterday.toDateString()) {
      return "Yesterday";
    }

    return messageDate.toLocaleDateString();
  }

  return (
    <div className="conversations-page">
      <div className="conversations-header">
        <div>
          <h1>Conversations &amp; Live Chat</h1>
          <p>Manage customer conversations and live messages.</p>
        </div>
      </div>

      <div className="chat-container">
        <div className="conversation-list">
          <h2>Customers</h2>

          <input
            type="text"
            placeholder="Search customers..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          {customersLoading ? (
            <p className="no-conversations">Loading customers...</p>
          ) : filteredCustomers.length === 0 ? (
            <p className="no-conversations">
              No customers found. Add customers in Customer Management.
            </p>
          ) : (
            filteredCustomers.map((customer) => {
              const isSelected =
                selectedCustomer?.customer_id === customer.customer_id;

              const customerConversation = findCustomerConversation(
                customer,
                conversations,
              );

              return (
                <div
                  className={`conversation-item ${
                    isSelected ? "active-chat-item" : ""
                  }`}
                  key={customer.customer_id}
                  onClick={() => selectCustomer(customer)}
                >
                  <div className="customer-chat-info">
                    <h3>{customer.full_name}</h3>
                    <p>
                      {customerConversation
                        ? customerConversation.subject
                        : "Start a conversation"}
                    </p>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="chat-section">
          {selectedCustomer === null ? (
            <div className="empty-chat">
              <h2>Select a customer</h2>
              <p>Choose a customer from the left to open the chat.</p>
            </div>
          ) : (
            <>
              <div className="chat-header">
                <div>
                  <h2>{selectedCustomer.full_name}</h2>
                  <small>{selectedCustomer.email}</small>
                </div>
                <button className="delete-chat-button" onClick={deleteChat}>
                  Delete Chat
                </button>
              </div>

              <div className="chat-messages">
                {chatLoading ? (
                  <p className="no-chat-messages">Loading messages...</p>
                ) : chatMessages.length === 0 ? (
                  <p className="no-chat-messages">
                    No messages yet. Send the first message below.
                  </p>
                ) : (
                  chatMessages.map((chat, index) => (
                    <React.Fragment key={chat.message_id}>
                      {chat.sent_at &&
                        (index === 0 ||
                          !chatMessages[index - 1]?.sent_at ||
                          new Date(
                            chatMessages[index - 1].sent_at,
                          ).toDateString() !==
                            new Date(chat.sent_at).toDateString()) && (
                          <div className="chat-date-divider">
                            {getMessageDate(chat.sent_at)}
                          </div>
                        )}

                      <div
                        className={`agent-message ${
                          chat.sender_type === "AGENT"
                            ? "agent-message-own"
                            : "agent-message-customer"
                        }`}
                      >
                        <strong>
                          {chat.sender_type === "AGENT" ? "Agent" : "Customer"}
                          {" • "}
                          {chat.sent_at
                            ? new Date(chat.sent_at).toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit",
                              })
                            : ""}
                        </strong>

                        <div className="message-text">
                          <span>{chat.message_text}</span>

                          {chat.sender_type === "AGENT" && (
                            <span className="message-seen">✓✓</span>
                          )}
                        </div>
                      </div>
                    </React.Fragment>
                  ))
                )}
              </div>

              <div className="chat-input">
                <input
                  type="text"
                  placeholder="Type your message..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") sendMessage();
                  }}
                />

                <button onClick={sendMessage} disabled={!selectedConversation}>
                  Send
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default ConversationsAndLiveChats;
