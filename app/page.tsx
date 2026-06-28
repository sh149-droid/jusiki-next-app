"use client";

import Image from "next/image";
import { useMemo, useState } from "react";

type Stock = {
  id: number;
  name: string;
  buyPrice: number;
  currentPrice: number;
  quantity: number;
};

const initialStocks: Stock[] = [
  { id: 1, name: "삼성전자", buyPrice: 70000, currentPrice: 83000, quantity: 10 },
  { id: 2, name: "카카오", buyPrice: 62000, currentPrice: 48000, quantity: 8 },
  { id: 3, name: "현대차", buyPrice: 180000, currentPrice: 235000, quantity: 3 },
];

const stageNames = [
  "아주 마름",
  "매우 마름",
  "꽤 마름",
  "약간 마름",
  "보통",
  "약간 통통",
  "통통한 편",
  "아주 통통",
  "매우 뚱뚱",
  "아주 뚱뚱",
];

function getStage(rate: number) {
  if (rate <= -50) return 1;
  if (rate <= -35) return 2;
  if (rate <= -20) return 3;
  if (rate <= -10) return 4;
  if (rate < 5) return 5;
  if (rate < 15) return 6;
  if (rate < 30) return 7;
  if (rate < 50) return 8;
  if (rate < 80) return 9;
  return 10;
}

function getBackground(stage: number) {
  if (stage <= 2) return "from-slate-500 via-gray-300 to-stone-200";
  if (stage <= 4) return "from-blue-200 via-slate-100 to-yellow-100";
  if (stage <= 6) return "from-sky-300 via-green-100 to-yellow-100";
  if (stage <= 8) return "from-cyan-300 via-emerald-200 to-yellow-200";
  return "from-yellow-200 via-orange-200 to-pink-200";
}

function formatWon(value: number) {
  return `${Math.round(value).toLocaleString()}원`;
}

export default function Home() {
  const [stocks, setStocks] = useState(initialStocks);
  const [selectedId, setSelectedId] = useState(1);
  const [shareOpen, setShareOpen] = useState(false);

  const [form, setForm] = useState({
    name: "",
    buyPrice: "",
    currentPrice: "",
    quantity: "",
  });

  const selected = stocks.find((stock) => stock.id === selectedId) ?? stocks[0];

  const data = useMemo(() => {
    const invested = selected.buyPrice * selected.quantity;
    const evaluated = selected.currentPrice * selected.quantity;
    const profit = evaluated - invested;
    const rate = invested === 0 ? 0 : (profit / invested) * 100;
    const stage = getStage(rate);

    return {
      invested,
      evaluated,
      profit,
      rate,
      stage,
      stageName: stageNames[stage - 1],
    };
  }, [selected]);

  const addStock = () => {
    if (!form.name || !form.buyPrice || !form.currentPrice || !form.quantity) {
      alert("종목명, 매수가, 현재가, 수량을 모두 입력해 주세요.");
      return;
    }

    const newStock: Stock = {
      id: Date.now(),
      name: form.name,
      buyPrice: Number(form.buyPrice),
      currentPrice: Number(form.currentPrice),
      quantity: Number(form.quantity),
    };

    setStocks((prev) => [...prev, newStock]);
    setSelectedId(newStock.id);
    setForm({ name: "", buyPrice: "", currentPrice: "", quantity: "" });
  };

  const shareText = `나의 ${selected.name} 주식이는 ${data.stageName} 단계! 수익률 ${data.rate.toFixed(
    2
  )}%`;

  return (
    <main className="min-h-screen bg-[#f1f5f9] flex justify-center">
      <div className="w-full max-w-[430px] min-h-screen bg-white shadow-2xl overflow-hidden">
        <section
          className={`relative px-5 pt-8 pb-6 bg-gradient-to-b ${getBackground(
            data.stage
          )}`}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-black text-emerald-800">주식이 키우기</p>
              <h1 className="text-3xl font-black text-slate-900">{selected.name}</h1>
            </div>

            <button
              onClick={() => setShareOpen(true)}
              className="rounded-full bg-white/80 px-4 py-2 text-sm font-black shadow"
            >
              공유하기
            </button>
          </div>

          <div className="mt-5 rounded-[28px] bg-white/85 p-4 shadow-xl">
            <div className="grid grid-cols-2 gap-4">
              <Summary label="평가금액" value={formatWon(data.evaluated)} />
              <Summary
                label="수익률"
                value={`${data.rate >= 0 ? "+" : ""}${data.rate.toFixed(2)}%`}
                highlight={data.rate >= 0 ? "text-red-500" : "text-blue-500"}
              />
              <Summary label="투자금액" value={formatWon(data.invested)} />
              <Summary
                label="손익"
                value={`${data.profit >= 0 ? "+" : ""}${formatWon(data.profit)}`}
                highlight={data.profit >= 0 ? "text-red-500" : "text-blue-500"}
              />
            </div>
          </div>

          <div className="relative mt-7 h-[330px] rounded-[36px] bg-white/40 overflow-hidden shadow-inner">
            <div className="absolute top-5 left-5 z-10 rounded-full bg-white/90 px-4 py-2 text-sm font-black shadow">
              Lv.{data.stage} · {data.stageName}
            </div>

            <div className="absolute top-16 left-8 right-8 h-24 rounded-[32px] bg-white/30 blur-sm" />
            <div className="absolute inset-x-0 bottom-0 h-28 bg-green-300 rounded-t-[50%]" />
            <div className="absolute left-8 right-8 bottom-16 h-24 rounded-[32px] bg-white/60 border-4 border-white/70 shadow" />

            <div className="absolute inset-x-0 bottom-7 flex justify-center">
              <Image
                src={`/characters/stages${data.stage}.png`}
                alt="주식이 캐릭터"
                width={230}
                height={260}
                priority
                className="object-contain drop-shadow-2xl"
              />
            </div>
          </div>
        </section>

        <section className="px-5 py-5 space-y-4">
          <div className="flex gap-2 overflow-x-auto pb-1">
            {stocks.map((stock) => (
              <button
                key={stock.id}
                onClick={() => setSelectedId(stock.id)}
                className={`shrink-0 rounded-full px-4 py-2 text-sm font-black ${
                  selectedId === stock.id
                    ? "bg-slate-900 text-white"
                    : "bg-slate-100 text-slate-700"
                }`}
              >
                {stock.name}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Info label="매수가" value={formatWon(selected.buyPrice)} />
            <Info label="현재가" value={formatWon(selected.currentPrice)} />
            <Info label="수량" value={`${selected.quantity.toLocaleString()}주`} />
            <Info label="캐릭터 단계" value={`${data.stage}단계`} />
          </div>

          <div className="rounded-[28px] bg-slate-50 p-4 shadow-sm">
            <h2 className="mb-3 text-lg font-black">종목 추가</h2>

            <div className="grid grid-cols-2 gap-2">
              <Input
                placeholder="종목명"
                value={form.name}
                onChange={(value) => setForm({ ...form, name: value })}
              />
              <Input
                placeholder="수량"
                value={form.quantity}
                onChange={(value) => setForm({ ...form, quantity: value })}
              />
              <Input
                placeholder="매수가"
                value={form.buyPrice}
                onChange={(value) => setForm({ ...form, buyPrice: value })}
              />
              <Input
                placeholder="현재가"
                value={form.currentPrice}
                onChange={(value) => setForm({ ...form, currentPrice: value })}
              />
            </div>

            <button
              onClick={addStock}
              className="mt-3 w-full rounded-2xl bg-yellow-400 py-3 font-black text-slate-900 shadow"
            >
              + 주식이 추가하기
            </button>
          </div>

          <div className="rounded-[28px] bg-white p-4 shadow">
            <h2 className="mb-3 text-lg font-black">AI 투자 코멘트</h2>
            <p className="text-sm leading-6 text-slate-700">
              {data.rate >= 30
                ? `${selected.name} 주식이가 아주 통통해졌어요. 수익 구간이 크기 때문에 일부 수익 실현도 고려해볼 수 있습니다.`
                : data.rate >= 0
                ? `${selected.name} 주식이가 건강하게 자라고 있어요. 추세를 지켜보며 무리한 추가 매수는 조심하세요.`
                : `${selected.name} 주식이가 힘이 없어 보여요. 손실 구간에서는 추가 매수보다 리스크 점검이 먼저입니다.`}
            </p>
          </div>

          <div className="rounded-[28px] bg-white p-4 shadow">
            <h2 className="mb-3 text-lg font-black">시장 정보</h2>
            <div className="grid grid-cols-2 gap-3">
              <Market name="코스피" value="2,734.36" change="+0.68%" positive />
              <Market name="코스닥" value="856.23" change="-0.71%" />
            </div>
          </div>
        </section>

        {shareOpen && (
          <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50">
            <div className="w-full max-w-[430px] rounded-t-[32px] bg-white p-5">
              <h2 className="mb-2 text-xl font-black">공유하기</h2>
              <p className="mb-4 text-sm text-slate-500">{shareText}</p>

              <div className="grid grid-cols-3 gap-2">
                <button className="rounded-2xl bg-pink-100 py-3 font-black">
                  인스타
                </button>
                <button className="rounded-2xl bg-blue-100 py-3 font-black">
                  페이스북
                </button>
                <button className="rounded-2xl bg-yellow-100 py-3 font-black">
                  카카오톡
                </button>
              </div>

              <button
                onClick={() => {
                  navigator.clipboard.writeText(shareText);
                  alert("공유 문구를 복사했어요.");
                }}
                className="mt-3 w-full rounded-2xl bg-emerald-500 py-3 font-black text-white"
              >
                문구 복사하기
              </button>

              <button
                onClick={() => setShareOpen(false)}
                className="mt-3 w-full rounded-2xl bg-slate-900 py-3 font-black text-white"
              >
                닫기
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

function Summary({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string;
  highlight?: string;
}) {
  return (
    <div>
      <p className="text-xs text-slate-500">{label}</p>
      <p className={`text-lg font-black ${highlight ?? "text-slate-900"}`}>
        {value}
      </p>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-3xl bg-slate-50 p-4">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="font-black text-slate-900">{value}</p>
    </div>
  );
}

function Input({
  placeholder,
  value,
  onChange,
}: {
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <input
      className="rounded-2xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-emerald-400"
      placeholder={placeholder}
      value={value}
      onChange={(event) => onChange(event.target.value)}
    />
  );
}

function Market({
  name,
  value,
  change,
  positive,
}: {
  name: string;
  value: string;
  change: string;
  positive?: boolean;
}) {
  return (
    <div className="rounded-3xl bg-slate-50 p-4">
      <p className="text-sm font-black">{name}</p>
      <p className="text-xl font-black">{value}</p>
      <p className={`text-sm font-bold ${positive ? "text-red-500" : "text-blue-500"}`}>
        {change}
      </p>
    </div>
  );
}