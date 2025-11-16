import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useSignUpMutation } from "@/hooks/mutations/use-auth-mutation";
import { ChangeEvent, useState } from "react";
import { Link } from "react-router";
import { toast } from "sonner";

export default function SignUpPage() {
  const [form, setForm] = useState({
    email: "",
    password: "",
    nickname: "",
  });

  const handleChangeFormInput = (event: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const { mutate: signUp, isPending: isSignUpPending } = useSignUpMutation({
    onError: (error) => {
      toast.error(error.message, {
        position: "top-center",
      });
    },
  });

  const handleClickSignUpClick = () => {
    if (form.email.trim() === "") return;
    if (form.password.trim() === "") return;
    if (form.nickname.trim() === "") return;
    signUp(form);
  };

  return (
    <div className="mx-auto flex h-lvh max-w-[700px] flex-col justify-center gap-8">
      <div className="text-xl font-bold">회원가입</div>

      <div className="flex flex-col gap-2">
        <Input
          value={form.email}
          onChange={handleChangeFormInput}
          disabled={isSignUpPending}
          className="py-6"
          type="email"
          name="email"
          placeholder="example@abc.com"
        />
        <Input
          disabled={isSignUpPending}
          onChange={handleChangeFormInput}
          value={form.password}
          className="py-6"
          name="password"
          type="password"
          placeholder="password"
        />
        <Input
          disabled={isSignUpPending}
          onChange={handleChangeFormInput}
          value={form.nickname}
          className="py-6"
          name="nickname"
          type="text"
          placeholder="nickname"
        />
      </div>

      <div>
        <Button onClick={handleClickSignUpClick} className="w-full">
          회원가입
        </Button>
      </div>
      <div>
        <Link className="text-muted-foreground hover:underline" to={"/sign-in"}>
          이미 계정이 있다면? 로그인
        </Link>
      </div>
    </div>
  );
}
