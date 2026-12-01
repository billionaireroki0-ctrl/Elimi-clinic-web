import {useState} from 'react';
import {BellRing, CalendarCheck2, CheckCheck, MessageCircle, Clock3} from 'lucide-react';
import {AI_CHAT_SCENARIOS, getWhatsAppUrl} from '../data/clinicData';

export function AiBookingSection() {
  const [activeScenarioId, setActiveScenarioId] = useState(AI_CHAT_SCENARIOS[0].id);

  const activeScenario =
    AI_CHAT_SCENARIOS.find((s) => s.id === activeScenarioId) ?? AI_CHAT_SCENARIOS[0];

  return (
    <section
      id="ai-booking"
      className="bg-[#0A2A43] text-white py-16 sm:py-20 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column: Explanation & Benefits */}
          <div className="lg:col-span-6">
            <p className="text-sm font-semibold text-[#66E0D3] mb-2">
              24/7 WhatsApp Scheduling
            </p>
            <h2 className="font-heading font-bold text-2xl sm:text-3xl lg:text-4xl text-white tracking-tight [text-wrap:balance]">
              Book in 30 Seconds - No Calls, No Waiting
            </h2>
            <p className="mt-4 text-base sm:text-lg text-white/80 leading-relaxed max-w-xl">
              Chat with our AI Assistant on WhatsApp anytime. Tell it what you need,
              pick a date and time, and it books you instantly. It also sends reminders
              so you never miss your appointment.
            </p>

            {/* Key Capabilities */}
            <div className="mt-8 space-y-4">
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                  <Clock3 className="w-5 h-5 text-[#66E0D3]" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-heading font-semibold text-base text-white">
                    Instant Slot Availability
                  </h3>
                  <p className="text-sm text-white/75 mt-0.5">
                    See open morning, afternoon, and Saturday times right inside WhatsApp.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                  <CalendarCheck2 className="w-5 h-5 text-[#66E0D3]" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-heading font-semibold text-base text-white">
                    Confirmed in Two Messages
                  </h3>
                  <p className="text-sm text-white/75 mt-0.5">
                    No phone hold music or long web forms — pick a time and you are booked.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                  <BellRing className="w-5 h-5 text-[#66E0D3]" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-heading font-semibold text-base text-white">
                    Automatic WhatsApp Reminders
                  </h3>
                  <p className="text-sm text-white/75 mt-0.5">
                    Helpful reminders before your visit plus easy rescheduling if plans change.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-8">
              <a
                href={getWhatsAppUrl(activeScenario.whatsappPrompt)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl bg-[#F4B844] hover:bg-[#E5A732] text-[#0A2A43] font-heading font-semibold text-sm sm:text-base transition-colors whitespace-nowrap min-h-[48px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <MessageCircle className="w-5 h-5" aria-hidden="true" />
                <span>Try the AI Booking on WhatsApp</span>
              </a>
            </div>
          </div>

          {/* Right Column: Interactive WhatsApp Chat Mockup */}
          <div className="lg:col-span-6">
            {/* Scenario Switcher */}
            <div className="mb-4 flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-medium text-white/70 mr-1">
                Preview conversation:
              </span>
              {AI_CHAT_SCENARIOS.map((scenario) => {
                const isSelected = scenario.id === activeScenario.id;
                return (
                  <button
                    key={scenario.id}
                    type="button"
                    onClick={() => setActiveScenarioId(scenario.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap min-h-[34px] ${
                      isSelected
                        ? 'bg-[#0E9A8B] text-white'
                        : 'bg-white/10 text-white/80 hover:bg-white/20'
                    }`}
                  >
                    {scenario.label}
                  </button>
                );
              })}
            </div>

            {/* Phone / WhatsApp Window */}
            <div className="rounded-2xl overflow-hidden border border-white/15 shadow-xl bg-[#ECE5DD] text-[#0A2A43]">
              {/* WhatsApp Header */}
              <div className="bg-[#075E54] text-white px-4 py-3.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-full bg-[#0E9A8B] flex items-center justify-center font-heading font-bold text-sm shrink-0">
                    ED
                  </div>
                  <div className="min-w-0">
                    <p className="font-heading font-semibold text-sm truncate">
                      Elim Dental AI Assistant
                    </p>
                    <p className="text-[11px] text-white/80 truncate">
                      Macjo Arcade, Ongata Rongai · Replies instantly
                    </p>
                  </div>
                </div>
                <span className="text-[11px] font-medium text-white/80 whitespace-nowrap shrink-0">
                  WhatsApp
                </span>
              </div>

              {/* Chat Conversation Stream */}
              <div className="p-4 sm:p-5 space-y-3.5 bg-[#EFEAE2]">
                <div className="flex justify-center">
                  <span className="text-[11px] font-medium text-[#0A2A43]/65 bg-white/85 px-3 py-1 rounded-md shadow-2xs">
                    Today
                  </span>
                </div>

                {activeScenario.messages.map((msg, idx) => {
                  const isPatient = msg.sender === 'patient';
                  return (
                    <div
                      key={`${activeScenario.id}-${idx}`}
                      className={`flex ${isPatient ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[85%] sm:max-w-[80%] rounded-xl px-3.5 py-2.5 shadow-2xs text-sm leading-relaxed ${
                          isPatient
                            ? 'bg-[#D9FDD3] text-[#111B21] rounded-tr-xs'
                            : 'bg-white text-[#111B21] rounded-tl-xs'
                        }`}
                      >
                        <p>{msg.text}</p>
                        <div className="mt-1 flex items-center justify-end gap-1 text-[10px] text-[#667781] tabular-nums">
                          <span>{msg.time}</span>
                          {isPatient && (
                            <CheckCheck
                              className="w-3.5 h-3.5 text-[#53BDEB]"
                              aria-hidden="true"
                            />
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Mock Input Bar linking to real WhatsApp */}
              <div className="bg-[#F0F2F5] px-4 py-3 border-t border-black/5 flex items-center justify-between gap-3">
                <span className="text-xs sm:text-sm text-[#667781] truncate">
                  Message Elim Dental on WhatsApp...
                </span>
                <a
                  href={getWhatsAppUrl(activeScenario.whatsappPrompt)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 min-h-[36px]"
                >
                  <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Open Chat</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
