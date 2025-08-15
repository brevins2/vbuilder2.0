import * as React from "react";
import { useNavigate } from "react-router-dom";
import { Check, ChevronsUpDown, ShieldAlert, User, Users, School } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

const roles = [
  {
    value: "administrator",
    label: "Administrator",
    icon: <ShieldAlert className="mr-2 h-4 w-4" />,
    path: "/account/home",
  },
  {
    value: "teacher",
    label: "Teacher",
    icon: <School className="mr-2 h-4 w-4" />,
    path: "/account/home",
  },
  {
    value: "student",
    label: "Student",
    icon: <User className="mr-2 h-4 w-4" />,
    path: "/account/home",
  },
  {
    value: "superAdmin",
    label: "Super Administrator",
    icon: <Users className="mr-2 h-4 w-4" />,
    path: "/account/home",
  },
];

export function RoleSelector({ currentRole }) {
  const [open, setOpen] = React.useState(false);
  const [value, setValue] = React.useState(currentRole?.toLowerCase() || "");
  const navigate = useNavigate();

  const handleRoleChange = (selectedRole) => {
    setValue(selectedRole);
    setOpen(false);
    const role = roles.find((r) => r.value === selectedRole);
    if (role) {
      navigate(role.path);
    }
  };

  const selectedRole = roles.find((role) => role.value === value) || roles[0];

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-52 justify-between"
        >
          <div className="flex items-center">
            {selectedRole.icon}
            <span>{selectedRole.label}</span>
          </div>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-52 p-0">
        <Command>
          <CommandInput placeholder="Search role..." />
          <CommandEmpty>No role found.</CommandEmpty>
          <CommandGroup>
            {roles.map((role) => (
              <CommandItem
                key={role.value}
                value={role.value}
                onSelect={handleRoleChange}
                className="flex items-center"
              >
                {role.icon}
                <span>{role.label}</span>
                <Check
                  className={cn(
                    "ml-auto h-4 w-4",
                    value === role.value ? "opacity-100" : "opacity-0"
                  )}
                />
              </CommandItem>
            ))}
          </CommandGroup>
        </Command>
      </PopoverContent>
    </Popover>
  );
} 