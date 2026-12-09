package com.example.circuit_designer;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import com.example.circuit_designer.util.FolderCopyUtil;
import java.nio.file.Paths;

@SpringBootApplication
public class CircuitDesignerApplication {

    static class CopyFilesThread implements Runnable {
        @Override
        public void run() {
            for(;;) {
                try {
                    FolderCopyUtil.copyFolder(
                            Paths.get("C:\\Users\\304022\\workspace\\circuit-designer\\src\\main\\resources\\static"),
                            Paths.get("C:\\Users\\304022\\workspace\\circuit-designer\\target\\classes\\static")
                    );
                    Thread.sleep(1000);
                } catch (Exception e) {
                    e.printStackTrace();
                }
            }
        }
    }

	public static void main(String[] args) {

        (new Thread(new CopyFilesThread())).start();
        SpringApplication.run(CircuitDesignerApplication.class, args);

	}

}
