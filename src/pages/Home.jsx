import React from "react";
import { Link } from "react-router-dom";

const Home = () => (
  <div className="flex flex-col items-center justify-center min-h-screen bg-gray-900 text-white">
    <h1 className="text-4xl mb-6 font-bold">LOL 타이밍 미니게임</h1>
    <div className="space-x-4">
      <Link to="/smite">
        <button className="bg-blue-600 hover:bg-blue-700 px-6 py-3 rounded shadow">
          강타 타이밍 맞추기
        </button>
      </Link>
      <Link to="/zhonya">
        <button className="bg-yellow-500 hover:bg-yellow-600 px-6 py-3 rounded shadow">
          존야 타이밍 맞추기
        </button>
      </Link>
      <Link to="/membership">
        <button className="bg-purple-600 hover:bg-purple-700 px-6 py-3 rounded shadow">
          멤버십 결제
        </button>
      </Link>
    </div>
  </div>
);

export default Home;
