import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Heart, MessageCircle } from "lucide-react";

import { db } from "../firebase"; // make sure this file exists
import { ref, push, onValue } from "firebase/database";

interface Comment {
  id: string;
  name: string;
  message: string;
  timestamp: number;
}

const Index = () => {
  const { toast } = useToast();
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [comments, setComments] = useState<Comment[]>([]);

  const targetDate = new Date("2025-10-28T00:00:00").getTime();

  // ⏰ Countdown timer
  useEffect(() => {
    const updateCountdown = () => {
      const now = new Date().getTime();
      const distance = targetDate - now;

      if (distance > 0) {
        setTimeLeft({
          days: Math.floor(distance / (1000 * 60 * 60 * 24)),
          hours: Math.floor(
            (distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)
          ),
          minutes: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)),
          seconds: Math.floor((distance % (1000 * 60)) / 1000),
        });
      }
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, [targetDate]);

  // 💬 Realtime comments listener
  useEffect(() => {
    const commentsRef = ref(db, "comments");
    const unsubscribe = onValue(commentsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const loaded = Object.values(data) as Comment[];
        // sort newest first
        loaded.sort((a, b) => b.timestamp - a.timestamp);
        setComments(loaded);
      } else {
        setComments([]);
      }
    });

    return () => unsubscribe();
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !message.trim()) {
      toast({
        title: "Missing information",
        description: "Please enter your name and message",
        variant: "destructive",
      });
      return;
    }

    const newComment: Comment = {
      id: Date.now().toString(),
      name: name.trim(),
      message: message.trim(),
      timestamp: Date.now(),
    };

    // ✨ Push to Firebase (instead of localStorage)
    push(ref(db, "comments"), newComment);

    setName("");
    setMessage("");
    toast({
      title: "Comment added!",
      description: "Thanks for sharing your excitement!",
    });
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/20 via-accent/10 to-secondary/20 py-8 px-4">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-4 animate-fade-in">
          <h1 className="text-4xl md:text-6xl font-bold bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent">
            Ella & Jack's Return
          </h1>
        </div>

        {/* Countdown */}
        <Card className="p-8 md:p-12 bg-card/80 backdrop-blur-sm border-2 border-primary/20 shadow-2xl animate-scale-in">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8 mb-8">
            {[
              { label: "Days", value: timeLeft.days },
              { label: "Hours", value: timeLeft.hours },
              { label: "Minutes", value: timeLeft.minutes },
              { label: "Seconds", value: timeLeft.seconds },
            ].map((item, index) => (
              <div
                key={item.label}
                className="text-center space-y-2 animate-fade-in"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="text-4xl md:text-6xl font-bold bg-gradient-to-br from-primary via-accent to-secondary bg-clip-text text-transparent">
                  {item.value.toString().padStart(2, "0")}
                </div>
                <div className="text-sm md:text-lg text-muted-foreground uppercase tracking-wider">
                  {item.label}
                </div>
              </div>
            ))}
          </div>
          <div className="text-center pt-4 border-t border-border">
            <p className="text-xl md:text-2xl text-muted-foreground flex items-center justify-center gap-2">
              <Heart className="text-primary animate-pulse" />
              Until Ella & Jack are home!
            </p>
          </div>
        </Card>

        {/* Comments Section */}
        <Card className="p-6 bg-card/80 backdrop-blur-sm border-2 border-accent/20 shadow-xl animate-fade-in">
          <div className="flex items-center gap-2 mb-6">
            <MessageCircle className="text-accent" />
            <h2 className="text-2xl font-semibold">Share Your Excitement!</h2>
          </div>

          <form
            onSubmit={handleSubmit}
            className="space-y-4 mb-8 pb-8 border-b border-border"
          >
            <div className="grid md:grid-cols-2 gap-4">
              <Input
                placeholder="Your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="border-accent/30 focus:border-accent"
                maxLength={50}
              />
              <Button
                type="submit"
                className="bg-gradient-to-r from-primary via-accent to-secondary hover:opacity-90 transition-opacity"
                size="lg"
              >
                Post Comment
              </Button>
            </div>
            <Textarea
              placeholder="Leave a message..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="min-h-[100px] border-accent/30 focus:border-accent resize-none"
              maxLength={500}
            />
          </form>

          <div>
            <h3 className="text-xl font-semibold mb-4">
              Messages ({comments.length})
            </h3>
            <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
              {comments.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">
                  No comments yet. Be the first to share!
                </p>
              ) : (
                comments.map((comment) => (
                  <div
                    key={comment.id}
                    className="p-4 rounded-lg bg-gradient-to-br from-primary/5 to-accent/5 border border-border hover:border-primary/30 transition-colors animate-fade-in"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <span className="font-semibold text-primary">
                        {comment.name}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {formatDate(comment.timestamp)}
                      </span>
                    </div>
                    <p className="text-sm text-foreground whitespace-pre-wrap">
                      {comment.message}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Index;
