
document.addEventListener("DOMContentLoaded", () => {

    // ANO AUTOMÁTICO
    const year = document.getElementById("year");

    if (year) {
        year.textContent = new Date().getFullYear();
    }


    // MENU PARA CELULARES
    const menuButton = document.querySelector(".menu-toggle");
    const navigation = document.querySelector(".navigation");

    if (menuButton && navigation) {

        menuButton.addEventListener("click", () => {

            const opened = navigation.classList.toggle("active");

            menuButton.setAttribute("aria-expanded", opened);
            menuButton.textContent = opened ? "✕" : "☰";

        });

        navigation.querySelectorAll("a").forEach(link => {

            link.addEventListener("click", () => {

                navigation.classList.remove("active");
                menuButton.setAttribute("aria-expanded", "false");
                menuButton.textContent = "☰";

            });

        });
    }


    // CONFIGURAÇÃO DO WHATSAPP
    const phone = String(MORDOMO_CONFIG.whatsapp || "")
        .replace(/\D/g, "");

    const whatsappButton =
        document.getElementById("whatsappButton");

    if (whatsappButton && phone) {

        whatsappButton.href =
            `https://wa.me/${phone}?text=${encodeURIComponent(
                "Olá! Gostaria de conhecer os serviços da Mordomo."
            )}`;

        whatsappButton.target = "_blank";
        whatsappButton.rel = "noopener noreferrer";

    }


    // FORMULÁRIO DE ORÇAMENTO
    const form = document.getElementById("quoteForm");
    const formMessage = document.getElementById("formMessage");

    if (!form || !formMessage) return;

    form.addEventListener("submit", async event => {

        event.preventDefault();

        if (!form.reportValidity()) return;

        const button = form.querySelector('button[type="submit"]');

        const data = new FormData(form);

        const nome = data.get("nome");
        const telefone = data.get("telefone");
        const tipo = data.get("tipo");
        const local = data.get("local");
        const mensagem = data.get("mensagem") || "Não informado";

        // MENSAGEM PARA O WHATSAPP
        const whatsappMessage = `
Olá! Gostaria de solicitar um orçamento com a ${MORDOMO_CONFIG.nome}.

Nome: ${nome}

Telefone: ${telefone}

Serviço: ${tipo}

Localização: ${local}

Descrição: ${mensagem}
        `;

        const whatsappURL = phone
            ? `https://wa.me/${phone}?text=${encodeURIComponent(whatsappMessage)}`
            : null;


        // PREPARAÇÃO DO ENVIO POR E-MAIL
        const emailData = {
            nome: nome,
            telefone: telefone,
            tipo: tipo,
            local: local,
            mensagem: mensagem,
            _subject: "Nova solicitação de orçamento - Mordomo"
        };

        button.disabled = true;
        button.textContent = "Enviando solicitação...";

        formMessage.textContent = "Estamos enviando sua solicitação...";
        formMessage.style.color = "#173b32";


        try {

            const response = await fetch(
                "https://formsubmit.co/ajax/mordomoservicosesolucoes@gmail.com",
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json",
                        "Accept": "application/json"
                    },

                    body: JSON.stringify(emailData)
                }
            );

            const result = await response.json();

            if (!response.ok || result.success === false) {
                throw new Error("Não foi possível enviar a solicitação.");
            }


            // CONFIRMAÇÃO DO ENVIO
            formMessage.textContent =
                "Solicitação enviada com sucesso! Obrigado por entrar em contato.";

            formMessage.style.color = "#173b32";


            // LINK PARA CONTINUAR PELO WHATSAPP
            if (whatsappURL) {

                const whatsappLink = document.createElement("a");

                whatsappLink.href = whatsappURL;
                whatsappLink.target = "_blank";
                whatsappLink.rel = "noopener noreferrer";
                whatsappLink.textContent = " Continuar atendimento pelo WhatsApp";

                whatsappLink.style.display = "block";
                whatsappLink.style.marginTop = "12px";
                whatsappLink.style.fontWeight = "700";
                whatsappLink.style.color = "#173b32";

                formMessage.appendChild(whatsappLink);

            }

            form.reset();

        } catch (error) {

            console.error("Erro no envio:", error);

            formMessage.textContent =
                "Não foi possível enviar sua solicitação. Tente novamente ou entre em contato pelo WhatsApp.";

            formMessage.style.color = "#b3261e";

        } finally {

            button.disabled = false;
            button.textContent = "Enviar solicitação ↗";

        }

    });

});
