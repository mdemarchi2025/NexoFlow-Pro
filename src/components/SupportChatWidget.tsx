// User Cliente. Componente do widget de chat de suporte, que pode ser aberto em qualquer página para interagir com o chatbot de IA.
"use client";

import { useState, useRef, useEffect, type FormEvent } from "react";
import { Bot, Loader2, Send, User, ArrowRight, MessageSquare, X } from "lucide-react";
import { answerSupportQuery, AnswerSupportQueryOutput } from "@/ai/flows/answer-support-queries";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { Drawer, DrawerContent, DrawerTrigger, DrawerHeader, DrawerTitle, DrawerDescription, DrawerFooter, DrawerClose } from "@/components/ui/drawer";


interface Message {
  role: "user" | "bot";
  content: string;
  action?: AnswerSupportQueryOutput['action'];
  link?: AnswerSupportQueryOutput['link'];
  linkText?: AnswerSupportQueryOutput['linkText'];
}

export function SupportChatWidget() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  const handleSumbit = async (e: FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage: Message = { role: "user", content: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const result = await answerSupportQuery({ query: input });
      const botMessage: Message = { 
        role: "bot", 
        content: result.answer,
        action: result.action,
        link: result.link,
        linkText: result.linkText
      };
      setMessages((prev) => [...prev, botMessage]);
    } catch (error) {
      const errorMessage: Message = {
        role: "bot",
        content: "Desculpe, encontrei um erro. Por favor, tente novamente.",
      };
      setMessages((prev) => [...prev, errorMessage]);
      console.error("Erro na consulta de suporte:", error);
    } finally {
      setIsLoading(false);
    }
  };

   useEffect(() => {
    if (scrollAreaRef.current) {
        const scrollContainer = scrollAreaRef.current.querySelector('div');
        if (scrollContainer) {
             scrollContainer.scrollTop = scrollContainer.scrollHeight;
        }
    }
  }, [messages]);


  return (
    <Drawer open={isOpen} onOpenChange={setIsOpen}>
      <DrawerTrigger asChild>
        <Button
          className="fixed bottom-6 right-6 h-16 w-16 rounded-full shadow-lg"
          size="icon"
        >
          <MessageSquare className="h-8 w-8" />
          <span className="sr-only">Abrir chat de suporte</span>
        </Button>
      </DrawerTrigger>
      <DrawerContent className="w-full max-w-lg h-[80vh] right-0 left-auto bottom-6 rounded-lg mr-6">
        <div className="flex flex-col h-full">
            <DrawerHeader>
                <DrawerTitle>Chatbot de Suporte</DrawerTitle>
                <DrawerDescription>
                Faça-me qualquer pergunta técnica sobre a plataforma NexoFlow.
                </DrawerDescription>
            </DrawerHeader>
            <div className="flex-1 overflow-hidden p-4">
                <ScrollArea className="h-full pr-4" ref={scrollAreaRef}>
                <div className="space-y-6">
                    {messages.length === 0 && (
                    <div className="flex items-start gap-4 justify-start">
                        <Avatar className="h-8 w-8">
                        <AvatarFallback><Bot /></AvatarFallback>
                        </Avatar>
                        <div className="flex flex-col space-y-2">
                            <div className="bg-muted rounded-lg p-3 text-sm">
                                Olá! Sou o assistente da NexoFlow. Como posso ajudar? Você pode perguntar sobre como criar campanhas, verificar seus ganhos ou entender nossos preços.
                            </div>
                        </div>
                    </div>
                    )}
                    {messages.map((message, index) => (
                    <div
                        key={index}
                        className={cn(
                        "flex items-start gap-4",
                        message.role === "user" ? "justify-end" : "justify-start"
                        )}
                    >
                        {message.role === "bot" && (
                        <Avatar className="h-8 w-8">
                            <AvatarFallback>
                            <Bot />
                            </AvatarFallback>
                        </Avatar>
                        )}
                        <div className="flex flex-col space-y-2">
                        <div
                            className={cn(
                            "max-w-md rounded-lg p-3 text-sm",
                            message.role === "user"
                                ? "bg-primary text-primary-foreground"
                                : "bg-muted"
                            )}
                        >
                            {message.content}
                        </div>
                        {message.action === 'open_link' && message.link && message.linkText && (
                            <Button asChild variant="outline" className="w-fit">
                                <Link href={message.link}>
                                    {message.linkText}
                                    <ArrowRight className="ml-2 h-4 w-4" />
                                </Link>
                            </Button>
                        )}
                        </div>
                        {message.role === "user" && (
                        <Avatar className="h-8 w-8">
                            <AvatarFallback>
                            <User />
                            </AvatarFallback>
                        </Avatar>
                        )}
                    </div>
                    ))}
                    {isLoading && (
                    <div className="flex items-start gap-4 justify-start">
                        <Avatar className="h-8 w-8">
                            <AvatarFallback>
                            <Bot />
                            </AvatarFallback>
                        </Avatar>
                        <div className="bg-muted rounded-lg p-3 flex items-center space-x-2">
                            <Loader2 className="h-4 w-4 animate-spin"/>
                            <span>Pensando...</span>
                        </div>
                    </div>
                    )}
                </div>
                </ScrollArea>
            </div>
            <DrawerFooter className="bg-background">
                <form onSubmit={handleSumbit} className="flex w-full items-center space-x-2">
                <Input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Digite sua pergunta aqui..."
                    disabled={isLoading}
                />
                <Button type="submit" disabled={isLoading}>
                    <Send className="h-4 w-4" />
                </Button>
                </form>
            </DrawerFooter>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
