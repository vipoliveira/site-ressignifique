"use strict";

// Nada aqui faz requisição de rede nem grava dados no navegador.
// O e-mail digitado só sai do aparelho se a pessoa enviar a mensagem.

const CONTACT_EMAIL = "vinicius@vipoliveira.xyz";
const SUBJECT = "Lista de espera do Ressignifique";

const form = document.getElementById("waitlist-form");
const emailInput = document.getElementById("email");
const emailError = document.getElementById("email-error");
const statusMessage = document.getElementById("form-status");
const result = document.getElementById("result");
const messageField = document.getElementById("message");
const copyButton = document.getElementById("copy-button");
const mailLink = document.getElementById("mail-link");

function buildMessage(email) {
  return [
    "Olá!",
    "",
    "Quero entrar na lista de espera do Ressignifique.",
    `Meu e-mail para contato: ${email}`,
  ].join("\n");
}

function buildMailto(message) {
  // mailto exige CRLF nas quebras de linha (RFC 6068).
  const body = message.replace(/\n/g, "\r\n");
  return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(SUBJECT)}&body=${encodeURIComponent(body)}`;
}

function getEmailError() {
  if (emailInput.validity.valueMissing) return "Digite seu e-mail.";
  if (!emailInput.validity.valid) return "Confira o e-mail. Exemplo: nome@exemplo.com";
  return "";
}

function showEmailError(text) {
  emailError.textContent = text;
  emailError.hidden = !text;
  if (text) {
    emailInput.setAttribute("aria-invalid", "true");
  } else {
    emailInput.removeAttribute("aria-invalid");
  }
}

async function copyMessage() {
  // navigator.clipboard só existe em HTTPS ou localhost.
  if (!navigator.clipboard) return false;
  try {
    await navigator.clipboard.writeText(messageField.value);
    return true;
  } catch (error) {
    console.warn("Não foi possível copiar a mensagem:", error);
    return false;
  }
}

function resetResult() {
  result.hidden = true;
  statusMessage.textContent = "";
}

async function handleSubmit(event) {
  event.preventDefault();

  const errorText = getEmailError();
  showEmailError(errorText);
  if (errorText) {
    resetResult();
    emailInput.focus();
    return;
  }

  const message = buildMessage(emailInput.value.trim());
  const mailto = buildMailto(message);
  messageField.value = message;
  mailLink.href = mailto;
  result.hidden = false;
  statusMessage.textContent = "Mensagem pronta. Envie pelo seu aplicativo de e-mail.";

  // A cópia começa antes de abrir o e-mail, enquanto a página ainda tem o foco.
  const copying = copyMessage();
  window.location.href = mailto;

  if (await copying) {
    statusMessage.textContent = "Mensagem pronta e copiada. Envie pelo seu aplicativo de e-mail.";
  }
}

async function handleCopy() {
  if (await copyMessage()) {
    statusMessage.textContent = "Mensagem copiada.";
    return;
  }
  messageField.focus();
  messageField.select();
  statusMessage.textContent = "Não foi possível copiar sozinho. O texto está selecionado: use o copiar do seu aparelho.";
}

// Com JavaScript, as mensagens de erro são nossas; sem ele, vale a validação do navegador.
form.noValidate = true;
form.addEventListener("submit", handleSubmit);
copyButton.addEventListener("click", handleCopy);
emailInput.addEventListener("input", () => {
  showEmailError("");
  resetResult();
});
