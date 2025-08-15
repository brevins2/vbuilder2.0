import React from 'react';
import { useAuth } from '../utils/AuthContext';
import { Sparkles } from 'lucide-react';

const HomePage = () => {
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-lg border bg-gradient-to-r from-primary/20 via-primary/10 to-background p-6">
        <div className="flex flex-col space-y-2">
          <div className="flex items-center">
            <Sparkles className="mr-2 h-5 w-5 text-primary" />
            <h2 className="text-xl font-semibold">
              Welcome back, {user?.name || "User"}
            </h2>
          </div>
          <p className="text-muted-foreground">
            Create, manage, and analyze assessments all in one place
          </p>
          
          <div className="mt-4 flex flex-wrap gap-3">
            <div className="rounded-md bg-primary px-3 py-1 text-xs text-primary-foreground">
              {user?.role || "Guest"}
            </div>
            {user?.organizationId && (
              <div className="rounded-md bg-secondary px-3 py-1 text-xs text-secondary-foreground">
                Organization ID: {user.organizationId}
              </div>
            )}
          </div>
        </div>
        
        {/* Decorative background elements */}
        <div className="absolute right-0 top-0 h-full w-1/3 bg-gradient-to-l from-primary/5 to-transparent" />
        <div className="absolute bottom-0 right-8 h-32 w-32 rounded-full bg-primary/10" />
      </div>
    </div>
  );
};

export default HomePage;
