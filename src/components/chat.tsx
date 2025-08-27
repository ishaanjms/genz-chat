"use client";

import { useState, useRef, useEffect, useTransition } from 'react';
import { CornerDownLeft, Loader2, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { empatheticResponse } from '@/ai/flows/empathetic-response';

type Message = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
};

export function Chat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isPending, startTransition] = useTransition();
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isPending]);
  
  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    if (e.target.value.length <= 500) {
      setInput(e.target.value);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!input.trim() || isPending) return;

    const userInput = input;
    const userMessageId = Date.now().toString();
    const newMessages: Message[] = [
      ...messages,
      { id: userMessageId, role: 'user', content: userInput },
    ];

    setMessages(newMessages);
    setInput('');

    startTransition(async () => {
      try {
        const flowInput = { messages: newMessages.map(({ role, content }) => ({ role, content })) };
        const aiResponse = await empatheticResponse(flowInput);

        const aiMessageId = Date.now().toString();
        setMessages((prev) => [
          ...prev,
          { id: aiMessageId, role: 'assistant', content: aiResponse.aiResponse },
        ]);
      } catch (error) {
        console.error(error);
        const errorMessageId = Date.now().toString();
        setMessages((prev) => [
          ...prev,
          { id: errorMessageId, role: 'assistant', content: "oops, something went wrong. please try again. 😅" },
        ]);
      }
    });
  };

  return (
    <div className="flex flex-col h-screen bg-background">
      <header className="p-4 border-b flex items-center gap-3 shadow-sm">
        <div className="flex items-center justify-center w-10 h-10 rounded-full bg-primary text-primary-foreground">
          <Sparkles className="w-6 h-6" />
        </div>
        <h1 className="text-xl font-semibold text-foreground">Aura</h1>
      </header>

      <main className="flex-1 overflow-y-auto p-4 md:p-6">
        <div className="max-w-2xl mx-auto space-y-6">
          <div className="flex items-start gap-3 animate-fade-in">
            <Avatar>
              <AvatarFallback className="bg-accent text-accent-foreground">
                <Sparkles className="w-5 h-5" />
              </AvatarFallback>
            </Avatar>
            <div className="bg-card rounded-xl p-4 text-card-foreground shadow-sm">
              <p className="whitespace-pre-wrap">hey, i'm aura. what's on your mind?</p>
            </div>
          </div>
      
          {messages.map((msg) => (
            <div key={msg.id} className={`flex items-start gap-3 animate-fade-in ${msg.role === 'user' ? 'justify-end' : ''}`}>
              {msg.role === 'assistant' && (
                <Avatar>
                  <AvatarFallback className="bg-accent text-accent-foreground">
                    <Sparkles className="w-5 h-5" />
                  </AvatarFallback>
                </Avatar>
              )}
              <div className={`rounded-xl p-4 shadow-sm max-w-[85%] ${msg.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-card text-card-foreground'}`}>
                <p className="whitespace-pre-wrap">{msg.content}</p>
              </div>
            </div>
          ))}
      
          {isPending && (
            <div className="flex items-start gap-3 animate-fade-in">
              <Avatar>
                <AvatarFallback className="bg-accent text-accent-foreground">
                  <Sparkles className="w-5 h-5" />
                </AvatarFallback>
              </Avatar>
              <div className="bg-card rounded-xl p-4 text-card-foreground shadow-sm">
                <Loader2 className="animate-spin h-5 w-5" />
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>
      </main>

      <footer className="p-4 md:p-6 border-t bg-background">
        <div className="max-w-2xl mx-auto space-y-4">
          <form onSubmit={handleSubmit} className="relative">
            <Textarea
              value={input}
              onChange={handleInputChange}
              placeholder="vent here..."
              className="pr-24 min-h-[60px] rounded-xl resize-none"
              maxLength={500}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit(e as any);
                }
              }}
            />
            <div className="absolute bottom-3 right-3 flex items-center gap-2">
              <span className="text-xs text-muted-foreground">{input.length}/500</span>
              <Button type="submit" size="icon" disabled={isPending || !input.trim()}>
                <CornerDownLeft className="w-5 h-5" />
                <span className="sr-only">Send</span>
              </Button>
            </div>
          </form>
        </div>
      </footer>
    </div>
  );
}
