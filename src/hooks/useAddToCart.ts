import { useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import type { RootState, AppDispatch } from "@/redux/store";
import type { CardImageType } from "@/components/card/card.type";
import { addItemCart } from "@/services/cart";

export function useAddToCart() {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const token = useSelector((state: RootState) => state.user.token);

  const handleAddToCart = useCallback(
    async (event: React.MouseEvent, data?: CardImageType) => {
      event.preventDefault();
      event.stopPropagation();
      if (!data) return;

      if (token === "") {
        if (window.confirm("로그인후 이용해주세요\n로그인 하시겠습니까?")) {
          navigate("/login");
        }
        return;
      }

      if (data.soldOut) {
        alert("품절된 상품입니다.");
        return;
      }

      await addItemCart({
        objects: { ...data, addCount: 1 },
        dispatch,
      });
    },
    [token, navigate, dispatch],
  );

  return { handleAddToCart };
}
