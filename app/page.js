import Image from "next/image";
import SearchBar from "../Components/SeachBar";

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-between p-8">
      <SearchBar />
    </div>
  );
}
