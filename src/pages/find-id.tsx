import { useState } from "react";
import { cn } from "@/lib/cn";
import { useForm, FieldErrors } from "react-hook-form";
import { Center } from "@/components/ui/Center";
import { Container, InputWrapper } from "@/components/ui/FormElements";
import { ErrorMessage } from "@hookform/error-message";
import { formatPhoneNumber, numberOnly } from "../utils/common";
import { useNavigate } from "react-router-dom";
import { getFindId } from "../api/axios-index";
interface DataType {
  name: string;
  birthDy: string;
  phoneNumber: string;
  code: string;
}
interface CheckedType {
  [key: string]: boolean;
}
const FindId = () => {
  const [checked, setChecked] = useState<CheckedType>({
    phone: false,
    code: false,
  });
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(false);
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    // required,
    setFocus,
    setValue,
    reset,
    getValues,
    formState: { errors, touchedFields },
  } = useForm<DataType>({
    mode: "onChange",
    defaultValues: {
      // name: "조소연",
      // birthDy: "961016",
      // phoneNumber: "01077337236",
      // code: "000000",
    },
  });

  const onError = (errors: FieldErrors<DataType>) => {
    const errorKeys = Object.keys(errors);
    const fieldsOrder: (keyof DataType)[] = [
      "name",
      "birthDy",
      "phoneNumber",
      "code",
    ];
    if (errorKeys.length === 0) return;

    const firstError = fieldsOrder.find((key) => errorKeys.includes(key));
    if (!firstError) return;

    const fieldError = errors[firstError]; // FieldError | undefined

    if (!fieldError) return;

    if (fieldError.type === "noSpaces") {
      setValue(firstError, "");
    }

    setFocus(firstError);
    alert(fieldError.message || "Form validation error");
  };

  const onSubmit = async (data: DataType) => {
    if (!checked.phone) {
      alert("인증번호 전송해주세요");
      return;
    }
    if (!checked.code) {
      alert("인증번호 확인 완료해주세요");
      return;
    }

    getFindId(data)
      .then((data) => {
        alert(
          `회원님의 아이디는 <${data.id}>입니다.\n로그인 페이지로 이동합니다.`
        );
        navigate("/login");
      })
      .catch((error) => {
        if (error.code === "PGRST116") {
          if (
            window.confirm(
              "해당 정보를 가진 사용자가 없습니다. 회원가입 페이지로 이동하겠습니까?"
            )
          ) {
            navigate("/signup");
          }
        }
      });
  };

  // 타이머 설정
  const timer = () => {
    if (isTimerRunning) return; // 타이머가 이미 실행 중이면 추가 실행 방지

    setIsTimerRunning(true);
    setChecked((prevState) => ({ ...prevState, phone: true }));

    setTimeout(() => {
      if (isTimerRunning) {
        setChecked((prevState) => ({ ...prevState, phone: false }));
      }
    }, 10000);
  };
  // 타이머 멈추는 버튼
  const stopTimer = () => {
    setIsTimerRunning(false); // 타이머 상태 초기화
  };

  const codeSend = async () => {
    try {
      // 포트폴리오용 시뮬레이션: 실제 SMS 발송 없이 인증번호 000000 사용
      alert("인증번호는 000000 입니다.");
      timer();
    } catch (error) {
      console.error("SMS 전송 오류:", error);
    }
  };

  const verifyCode = async (code: string) => {
    try {
      if (code !== "000000") throw new Error("인증 코드 불일치");

      alert("인증코드 확인 완료");
      setChecked((prevState) => ({ ...prevState, code: true }));
    } catch (error) {
      alert("인증 코드가 일치하지 않습니다");
      console.error("인증 실패:", error);
    }
  };

  return (
    <Center>
      <Container>
        <h1>아이디 찾기</h1>
        <form onSubmit={handleSubmit(onSubmit, onError)} role="form" aria-label="아이디 찾기 폼">
          <InputWrapper>
            <div>
              <span>이름</span>
              <input
                type="text"
                placeholder="이름을 입력해주세요"
                {...register("name", { required: "이름을 입력하세요." })}
              />
              <ErrorMessage
                errors={errors}
                name="name"
                render={({ message }) =>
                  touchedFields.name ? <em>{message}</em> : null
                }
              />
            </div>
            <div>
              <span>생년월일</span>
              <input
                type="text"
                placeholder="법정생년월일 6자리를 입력해주세요."
                maxLength={6}
                {...register("birthDy", {
                  required: "생년월일을 입력하세요.",
                  minLength: {
                    value: 6,
                    message: "법정생년월일 6자리를 입력하세요.",
                  },
                })}
                onChange={(e) => {
                  const filteredValue = numberOnly(e.target.value);
                  setValue("birthDy", filteredValue); // 필터링한 값으로 업데이트
                }}
              />
              <ErrorMessage
                errors={errors}
                name="birthDy"
                render={({ message }) =>
                  touchedFields.birthDy ? <em>{message}</em> : null
                }
              />
            </div>

            <div>
              <span>핸드폰번호</span>
              <div
                className={cn(
                  "flex w-[400px] items-center gap-[30px]",
                  "[&_input[type=text]]:w-[300px]",
                  "[&_button[type=button]]:w-[100px] [&_button[type=button]]:bg-primary [&_button[type=button]]:text-white",
                  "[&_button[type=button].action]:bg-black"
                )}
              >
                <input
                  type="text"
                  placeholder="핸드폰번호를 입력해주세요"
                  maxLength={11}
                  {...register("phoneNumber", {
                    required: "핸드폰번호를 입력하세요.",
                    minLength: {
                      value: 11,
                      message: "핸드폰번호를 11자리를 입력하세요.",
                    },
                  })}
                  onChange={(e) => {
                    const filteredValue = numberOnly(e.target.value);
                    setValue("phoneNumber", filteredValue);
                    setChecked({ phone: false, code: false });
                  }}
                />
                <button
                  type="button"
                  className={cn(checked.phone && "action")}
                  onClick={() => {
                    if (getValues("phoneNumber").length !== 11) {
                      alert("핸드폰번호를 확인해주세요");
                      return;
                    }
                    if (checked.phone) return;

                    codeSend();
                  }}
                >
                  인증번호 전송
                </button>
              </div>
              <ErrorMessage
                errors={errors}
                name="phoneNumber"
                render={({ message }) =>
                  touchedFields.phoneNumber ? <em>{message}</em> : null
                }
              />
            </div>
            <div>
              <span>인증번호</span>
              <div
                className={cn(
                  "flex w-[400px] items-center gap-[30px]",
                  "[&_input[type=text]]:w-[300px]",
                  "[&_button[type=button]]:w-[100px] [&_button[type=button]]:bg-primary [&_button[type=button]]:text-white",
                  "[&_button[type=button].action]:bg-black"
                )}
              >
                <input
                  type="text"
                  placeholder="인증번호를 입력해주세요"
                  maxLength={6}
                  {...register("code", {
                    required: "인증번호를 입력하세요.",
                    minLength: {
                      value: 6,
                      message: "인증번호를 6자리를 입력하세요.",
                    },
                  })}
                  onChange={(e) => {
                    const filteredValue = numberOnly(e.target.value);
                    setValue("code", filteredValue);
                  }}
                />
                <button
                  type="button"
                  className={cn(checked.code && "action")}
                  onClick={() => {
                    if (!checked.phone) {
                      alert("인증번호 전송을 해주세요");
                      return;
                    }
                    if (getValues("code").length !== 6) {
                      alert("인증번호를 확인해주세요");
                      return;
                    }
                    verifyCode(getValues("code"));
                    stopTimer();
                  }}
                >
                  인증번호 확인
                </button>
              </div>
              <ErrorMessage
                errors={errors}
                name="code"
                render={({ message }) =>
                  touchedFields.code ? <em>{message}</em> : null
                }
              />
            </div>
          </InputWrapper>

          <InputWrapper variant="button">
            <button
              type="button"
              onClick={() => {
                reset();
              }}
            >
              초기화
            </button>
            <button type="submit">아이디 찾기</button>
          </InputWrapper>
        </form>
      </Container>
    </Center>
  );
};
export default FindId;
